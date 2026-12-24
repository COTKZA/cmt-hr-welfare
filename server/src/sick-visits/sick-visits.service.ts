import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthorizationService } from '@nestjs/authorization';
import type { AuthUser } from '../auth/auth-user.js';
import { fromDbDate, fromDbDateOrNull, toDbDate } from '../common/dates.js';
import { toPage } from '../common/list-query.dto.js';
import { toMoney } from '../common/money.js';
import { toEmployeeSummary } from '../common/names.js';
import { FilesService } from '../files/files.service.js';
import { FormRevisionsService } from '../form-revisions/form-revisions.service.js';
import { memoNo } from '../memos/memos.mapper.js';
import type {
  ApproveSickVisitDto,
  CreateSickVisitDto,
  ListSickVisitsDto,
  PrintSickVisitsDto,
  ReceiveSickVisitDto,
  SickVisitStatus,
  UpdateSickVisitDto,
} from './dto/sick-visits.dto.js';
import { SickVisitsPolicy } from './sick-visits.policy.js';
import {
  type SickVisitRow,
  SickVisitsRepository,
} from './sick-visits.repository.js';

function statusOf(row: SickVisitRow): SickVisitStatus {
  if (row.received_at) return 'RECEIVED';
  return row.approved_date ? 'WAITING_RECEIPT' : 'WAITING_APPROVAL';
}

/** Omits `illnessCause` entirely when the caller may not see it. */
function toResponse(row: SickVisitRow, showCause: boolean) {
  return {
    id: row.id,
    employee: toEmployeeSummary(row.employees),
    department: { id: row.departments.id, nameTh: row.departments.name_th },
    visitDate: fromDbDate(row.visit_date),
    visitCost: toMoney(row.visit_cost),
    ...(showCause && { illnessCause: row.illness_cause }),
    approvedDate: fromDbDateOrNull(row.approved_date),
    approvedBy: row.users?.full_name ?? null,
    receivedByName: row.received_by_name,
    receivedAt: row.received_at?.toISOString() ?? null,
    signature: row.signature_path,
    memo: row.memos && {
      id: row.memos.id,
      memoNo: memoNo(row.memos.departments.code, row.memos),
    },
    status: statusOf(row),
  };
}

@Injectable()
export class SickVisitsService {
  constructor(
    private readonly repository: SickVisitsRepository,
    private readonly authorization: AuthorizationService,
    private readonly files: FilesService,
    private readonly formRevisions: FormRevisionsService,
  ) {}

  async list(query: ListSickVisitsDto, user: AuthUser) {
    const [[rows, total], showCause] = await Promise.all([
      this.repository.list(query),
      this.canSeeCause(user),
    ]);
    return toPage(
      rows.map((row) => toResponse(row, showCause)),
      total,
      query,
    );
  }

  async findOne(id: number, user: AuthUser) {
    return toResponse(await this.load(id), await this.canSeeCause(user));
  }

  async create(dto: CreateSickVisitDto, user: AuthUser) {
    const row = await this.repository.create({
      employee_id: dto.employeeId,
      department_id: await this.currentDepartment(dto.employeeId),
      visit_date: toDbDate(dto.visitDate),
      visit_cost: dto.visitCost,
      illness_cause: dto.illnessCause,
    });
    return this.findOne(row.id, user);
  }

  async update(id: number, dto: UpdateSickVisitDto, user: AuthUser) {
    const row = await this.load(id);
    const employeeChanged =
      dto.employeeId !== undefined && dto.employeeId !== row.employee_id;
    const updated = await this.repository.updateIf(
      id,
      { approved_date: null },
      {
        ...(employeeChanged && {
          employee_id: dto.employeeId,
          department_id: await this.currentDepartment(dto.employeeId!),
        }),
        visit_date: dto.visitDate && toDbDate(dto.visitDate),
        visit_cost: dto.visitCost,
        illness_cause: dto.illnessCause,
      },
    );
    if (!updated) throw new ConflictException('รายการที่อนุมัติแล้วแก้ไขไม่ได้');
    return this.findOne(id, user);
  }

  async remove(id: number): Promise<void> {
    await this.load(id);
    if (!(await this.repository.deleteUnapproved(id))) {
      throw new ConflictException('รายการที่อนุมัติแล้วลบไม่ได้');
    }
  }

  async approve(id: number, dto: ApproveSickVisitDto, user: AuthUser) {
    await this.load(id);
    const updated = await this.repository.updateIf(
      id,
      { approved_date: null },
      { approved_date: toDbDate(dto.approvedDate), approved_by: user.id },
    );
    if (!updated) throw new ConflictException('รายการนี้อนุมัติไปแล้ว');
    return this.findOne(id, user);
  }

  async receive(id: number, dto: ReceiveSickVisitDto, user: AuthUser) {
    const row = await this.load(id);
    if (!row.approved_date) {
      throw new ConflictException('ต้องอนุมัติก่อนลงชื่อรับของ');
    }
    await this.files.withSignature(dto.signature, async (name) => {
      const updated = await this.repository.updateIf(
        id,
        { received_at: null },
        {
          received_at: new Date(),
          received_by_name: dto.receivedByName,
          signature_path: name,
        },
      );
      if (!updated) throw new ConflictException('รายการนี้ลงชื่อรับของไปแล้ว');
    });
    return this.findOne(id, user);
  }

  async linkMemo(id: number, memoId: number | null, user: AuthUser) {
    await this.load(id);
    await this.repository.linkMemo(id, memoId);
    return this.findOne(id, user);
  }

  async print(query: PrintSickVisitsDto, user: AuthUser) {
    const [rows, form, showCause] = await Promise.all([
      this.repository.print(query.from, query.to),
      this.formRevisions.current('FR-WL-007'),
      this.canSeeCause(user),
    ]);
    return {
      form,
      rows: rows.map((row) => ({
        id: Number(row.sick_visit_id),
        firstName: row.first_name,
        lastName: row.last_name,
        departmentName: row.department_name,
        visitCost: toMoney(row.visit_cost),
        visitDate: fromDbDate(row.visit_date),
        approvedDate: fromDbDateOrNull(row.approved_date),
        ...(showCause && { illnessCause: row.illness_cause }),
        receivedByName: row.received_by_name,
        signature: row.signature_path,
      })),
    };
  }

  private canSeeCause(user: AuthUser) {
    return this.authorization.can(SickVisitsPolicy, 'viewIllnessCause', user);
  }

  private async load(id: number): Promise<SickVisitRow> {
    const row = await this.repository.find(id);
    if (!row) throw new NotFoundException('ไม่พบรายการเยี่ยมไข้');
    return row;
  }

  private async currentDepartment(employeeId: number): Promise<number> {
    const employee = await this.repository.findEmployee(employeeId);
    if (!employee) throw new BadRequestException('ไม่พบพนักงาน');
    return employee.department_id;
  }
}
