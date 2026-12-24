import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  fromDbDate,
  fromDbDateOrNull,
  fullMonthsBetween,
  toBuddhistYear,
  toDbDate,
  toDbDateOrNull,
} from '../common/dates.js';
import { toPage } from '../common/list-query.dto.js';
import { toMoney, toMoneyOrNull } from '../common/money.js';
import { toEmployeeSummary } from '../common/names.js';
import { FormRevisionsService } from '../form-revisions/form-revisions.service.js';
import {
  type EstimateBenefitDto,
  type ListFuneralClaimsDto,
  type SaveFuneralClaimDto,
  SELF,
} from './dto/funeral-claims.dto.js';
import {
  type ClaimEmployee,
  type FuneralClaimRow,
  FuneralClaimsRepository,
} from './funeral-claims.repository.js';
import { pickRate } from './pick-rate.js';

function toResponse(row: FuneralClaimRow) {
  return {
    id: row.id,
    claimYearBe: row.claim_year_be,
    seqNo: row.seq_no,
    notifiedDate: fromDbDate(row.notified_date),
    employee: toEmployeeSummary(row.employees),
    informantName: row.informant_name,
    deceasedName: row.deceased_name,
    relationship: {
      code: row.relationships.code,
      nameTh: row.relationships.name_th,
    },
    deathDate: fromDbDate(row.death_date),
    cremationDate: fromDbDateOrNull(row.cremation_date),
    hireDate: fromDbDate(row.hire_date),
    serviceUntilDate: fromDbDate(row.service_until_date),
    serviceMonths: row.service_months ?? 0,
    benefitAmount: toMoneyOrNull(row.benefit_amount),
    status: row.benefit_amount === null ? 'WAITING_SETTLEMENT' : 'SETTLED',
  };
}

function hireDateOf(employee: ClaimEmployee): string {
  if (!employee.hire_date) {
    throw new BadRequestException(
      'พนักงานคนนี้ยังไม่มีวันเริ่มงาน กรุณาเพิ่มในข้อมูลพนักงานก่อน',
    );
  }
  return fromDbDate(employee.hire_date);
}

@Injectable()
export class FuneralClaimsService {
  constructor(
    private readonly repository: FuneralClaimsRepository,
    private readonly formRevisions: FormRevisionsService,
  ) {}

  async list(query: ListFuneralClaimsDto) {
    const [rows, total] = await this.repository.list(query);
    return toPage(rows.map(toResponse), total, query);
  }

  async findOne(id: number) {
    const claim = toResponse(await this.load(id));
    return {
      ...claim,
      suggestedAmount: await this.suggestAmount(
        await this.loadEmployee(claim.employee.id),
        claim.relationship.code,
        claim.serviceMonths,
        claim.deathDate,
      ),
    };
  }

  /** อายุงานและยอดที่ระบบเสนอ แสดงระหว่างกรอกฟอร์ม */
  async estimate(dto: EstimateBenefitDto) {
    const employee = await this.loadEmployee(dto.employeeId);
    const hireDate = hireDateOf(employee);
    if (dto.serviceUntilDate < hireDate) {
      return { hireDate, serviceMonths: null, suggestedAmount: null };
    }
    const serviceMonths = fullMonthsBetween(hireDate, dto.serviceUntilDate);
    return {
      hireDate,
      serviceMonths,
      suggestedAmount: await this.suggestAmount(
        employee,
        dto.relationshipCode,
        serviceMonths,
        dto.deathDate,
      ),
    };
  }

  async create(dto: SaveFuneralClaimDto) {
    const id = await this.repository.create({
      ...(await this.toColumns(dto)),
      claim_year_be: toBuddhistYear(dto.notifiedDate),
    });
    return this.findOne(id);
  }

  async update(id: number, dto: SaveFuneralClaimDto) {
    const row = await this.load(id);
    if (toBuddhistYear(dto.notifiedDate) !== row.claim_year_be) {
      throw new BadRequestException(
        `รายการนี้ออกเลขในปี ${row.claim_year_be} แล้ว วันที่ได้รับแจ้งต้องอยู่ในปีเดิม`,
      );
    }
    const updated = await this.repository.updateUnsettled(
      id,
      await this.toColumns(dto),
    );
    if (!updated) {
      throw new ConflictException('รายการที่สรุปเงินแล้วแก้ไขไม่ได้ ให้ยกเลิกการสรุปก่อน');
    }
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.load(id);
    if (!(await this.repository.deleteUnsettled(id))) {
      throw new ConflictException('รายการที่สรุปเงินแล้วลบไม่ได้');
    }
  }

  async settle(id: number, benefitAmount: number | null) {
    await this.load(id);
    await this.repository.setBenefit(id, benefitAmount);
    return this.findOne(id);
  }

  async print(year: number) {
    const [rows, form] = await Promise.all([
      this.repository.print(year),
      this.formRevisions.current('FR-WL-002'),
    ]);
    return {
      form,
      rows: rows.map((row) => ({
        seqNo: Number(row.seq_no),
        notifiedDate: fromDbDate(row.notified_date),
        employeeOrInformant: row.employee_or_informant,
        deceasedName: row.deceased_name,
        relationshipName: row.relationship_name,
        deathDate: fromDbDate(row.death_date),
        cremationDate: fromDbDateOrNull(row.cremation_date),
        hireDate: fromDbDate(row.hire_date),
        serviceText: row.service_text,
        benefitAmount: toMoneyOrNull(row.benefit_amount),
      })),
    };
  }

  /** ยอดเงินที่เสนอ ที่เดียวที่คำนวณเงินสวัสดิการ null = ไม่มีอัตราที่ตรง HR กรอกยอดเอง */
  private async suggestAmount(
    employee: ClaimEmployee,
    relationshipCode: string,
    serviceMonths: number,
    deathDate: string,
  ): Promise<number | null> {
    const rates = await this.repository.findRates(relationshipCode, deathDate);
    const rate = pickRate(rates, {
      companyId: employee.company_id,
      level: employee.level,
      serviceMonths,
    });
    return rate && toMoney(rate.amount);
  }

  private async load(id: number): Promise<FuneralClaimRow> {
    const row = await this.repository.find(id);
    if (!row) throw new NotFoundException('ไม่พบรายการฌาปนกิจ');
    return row;
  }

  private async loadEmployee(id: number): Promise<ClaimEmployee> {
    const employee = await this.repository.findEmployee(id);
    if (!employee) throw new BadRequestException('ไม่พบพนักงาน');
    return employee;
  }

  private async toColumns(dto: SaveFuneralClaimDto) {
    const hireDate = hireDateOf(await this.loadEmployee(dto.employeeId));
    if (dto.deathDate > dto.notifiedDate) {
      throw new BadRequestException('วันที่เสียชีวิตต้องไม่หลังวันที่ได้รับแจ้ง');
    }
    if (dto.cremationDate && dto.cremationDate < dto.deathDate) {
      throw new BadRequestException('กำหนดฌาปนกิจศพต้องไม่ก่อนวันที่เสียชีวิต');
    }
    if (dto.serviceUntilDate < hireDate) {
      throw new BadRequestException('วันที่นับอายุงานต้องไม่ก่อนวันเริ่มงานของพนักงาน');
    }
    return {
      notified_date: toDbDate(dto.notifiedDate),
      employee_id: dto.employeeId,
      informant_name: dto.relationshipCode === SELF ? dto.informantName : null,
      deceased_name: dto.deceasedName,
      relationship_code: dto.relationshipCode,
      death_date: toDbDate(dto.deathDate),
      cremation_date: toDbDateOrNull(dto.cremationDate),
      hire_date: toDbDate(hireDate),
      service_until_date: toDbDate(dto.serviceUntilDate),
    };
  }
}
