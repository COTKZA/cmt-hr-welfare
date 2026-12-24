import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  fromDbDate,
  fromDbDateOrNull,
  toDbDateOrNull,
  today,
} from '../common/dates.js';
import { isUniqueViolation } from '../common/document-no.js';
import { toPage } from '../common/list-query.dto.js';
import { toMoney, toMoneyOrNull } from '../common/money.js';
import { employeeName } from '../common/names.js';
import type { employees_employee_type } from '../generated/prisma/enums.js';
import type {
  CreateEmployeeDto,
  ListEmployeesDto,
  UpdateEmployeeDto,
} from './dto/employees.dto.js';
import {
  type EmployeeRow,
  EmployeesRepository,
} from './employees.repository.js';

export interface WelfareHistoryEntry {
  type: 'FUNERAL' | 'SICK_VISIT' | 'NEW_HIRE' | 'UNIFORM';
  /** id ที่ใช้เปิดเอกสาร สำหรับ UNIFORM คือ id ของรอบสำรวจ */
  id: number;
  date: string;
  detail: string;
  amount: number | null;
  completed: boolean;
}

function toResponse(row: EmployeeRow) {
  const endDate = fromDbDateOrNull(row.end_date);
  return {
    id: row.id,
    employeeCode: row.employee_code,
    titlePrefix: row.title_prefix,
    firstName: row.first_name,
    lastName: row.last_name,
    name: employeeName(row),
    company: {
      id: row.companies.id,
      code: row.companies.code,
      nameTh: row.companies.name_th,
    },
    department: { id: row.departments.id, nameTh: row.departments.name_th },
    position: row.positions && {
      id: row.positions.id,
      nameTh: row.positions.name_th,
    },
    level: row.level,
    employeeType: row.employee_type,
    hireDate: fromDbDateOrNull(row.hire_date),
    endDate,
    isActive: endDate === null || endDate > today(),
  };
}

@Injectable()
export class EmployeesService {
  constructor(private readonly repository: EmployeesRepository) {}

  async list(query: ListEmployeesDto) {
    const [rows, total] = await this.repository.list(query);
    return toPage(rows.map(toResponse), total, query);
  }

  async findOne(id: number) {
    return toResponse(await this.load(id));
  }

  create(dto: CreateEmployeeDto) {
    this.checkDates(dto.employeeType ?? 'PERMANENT', dto.hireDate, dto.endDate);
    return this.rejectDuplicate(
      this.repository.create({
        company_id: dto.companyId,
        employee_code: dto.employeeCode,
        title_prefix: dto.titlePrefix,
        first_name: dto.firstName,
        last_name: dto.lastName,
        department_id: dto.departmentId,
        position_id: dto.positionId,
        level: dto.level,
        employee_type: dto.employeeType,
        hire_date: toDbDateOrNull(dto.hireDate),
        end_date: toDbDateOrNull(dto.endDate),
      }),
    );
  }

  async update(id: number, dto: UpdateEmployeeDto) {
    const row = await this.load(id);
    this.checkDates(
      dto.employeeType ?? row.employee_type,
      dto.hireDate === undefined
        ? fromDbDateOrNull(row.hire_date)
        : dto.hireDate,
      dto.endDate === undefined ? fromDbDateOrNull(row.end_date) : dto.endDate,
    );
    return this.rejectDuplicate(
      this.repository.update(id, {
        company_id: dto.companyId,
        employee_code: dto.employeeCode,
        title_prefix: dto.titlePrefix,
        first_name: dto.firstName,
        last_name: dto.lastName,
        department_id: dto.departmentId,
        position_id: dto.positionId,
        level: dto.level,
        employee_type: dto.employeeType,
        hire_date:
          dto.hireDate === undefined ? undefined : toDbDateOrNull(dto.hireDate),
        end_date:
          dto.endDate === undefined ? undefined : toDbDateOrNull(dto.endDate),
      }),
    );
  }

  async welfareHistory(id: number): Promise<WelfareHistoryEntry[]> {
    await this.load(id);
    const [funerals, visits, issues, uniforms] =
      await this.repository.welfareHistory(id);
    const entries: WelfareHistoryEntry[] = [
      ...funerals.map((row) => ({
        type: 'FUNERAL' as const,
        id: row.id,
        date: fromDbDate(row.notified_date),
        detail: `${row.deceased_name} (${row.relationships.name_th})`,
        amount: toMoneyOrNull(row.benefit_amount),
        completed: row.benefit_amount !== null,
      })),
      ...visits.map((row) => ({
        type: 'SICK_VISIT' as const,
        id: row.id,
        date: fromDbDate(row.visit_date),
        detail: 'เยี่ยมไข้',
        amount: toMoney(row.visit_cost),
        completed: row.received_at !== null,
      })),
      ...issues.map((row) => ({
        type: 'NEW_HIRE' as const,
        id: row.id,
        date: fromDbDate(row.issue_date),
        detail: `${sumQuantity(row.new_hire_issue_items)} ชิ้น`,
        amount: row.new_hire_issue_items.reduce(
          (sum, item) => sum + (toMoneyOrNull(item.line_total) ?? 0),
          0,
        ),
        completed: row.received_at !== null,
      })),
      ...uniforms.map((row) => ({
        type: 'UNIFORM' as const,
        id: row.survey_id,
        date: fromDbDate(
          row.responded_date ?? row.uniform_surveys.return_due_date,
        ),
        detail: `ประจำปี ${row.uniform_surveys.survey_year_be} จำนวน ${sumQuantity(row.uniform_response_items)} ตัว`,
        amount: null,
        completed: row.received_at !== null,
      })),
    ];
    return entries.sort((a, b) => b.date.localeCompare(a.date));
  }

  private async load(id: number): Promise<EmployeeRow> {
    const row = await this.repository.find(id);
    if (!row) throw new NotFoundException('ไม่พบพนักงาน');
    return row;
  }

  private checkDates(
    type: employees_employee_type,
    hireDate: string | null | undefined,
    endDate: string | null | undefined,
  ) {
    if (type === 'PERMANENT' && !hireDate) {
      throw new BadRequestException('พนักงานประจำต้องมีวันเริ่มงาน');
    }
    if (hireDate && endDate && endDate < hireDate) {
      throw new BadRequestException('วันพ้นสภาพต้องไม่ก่อนวันเริ่มงาน');
    }
  }

  private async rejectDuplicate(saving: Promise<EmployeeRow>) {
    try {
      return toResponse(await saving);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('บริษัทนี้มีรหัสพนักงานนี้อยู่แล้ว');
      }
      throw error;
    }
  }
}

function sumQuantity(items: { quantity: number }[]) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
