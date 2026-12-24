import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  fromDbDate,
  fromDbDateOrNull,
  toDbDate,
  today,
} from '../common/dates.js';
import { isUniqueViolation } from '../common/document-no.js';
import { FilesService } from '../files/files.service.js';
import { FormRevisionsService } from '../form-revisions/form-revisions.service.js';
import type { uniform_surveys } from '../generated/prisma/client.js';
import { SURVEY_ITEM_CODES } from '../welfare-items/item-codes.js';
import type {
  CreateUniformSurveyDto,
  ListEligibleEmployeesDto,
  SaveUniformResponseDto,
  UniformResponseStatus,
  UpdateUniformSurveyDto,
} from './dto/uniform-surveys.dto.js';
import {
  type ResponseItemData,
  type UniformPrintRow,
  type UniformResponseRow,
  UniformSurveysRepository,
} from './uniform-surveys.repository.js';

const PRINT_SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL'];

function toSurvey(row: uniform_surveys) {
  return {
    id: row.id,
    surveyYearBe: row.survey_year_be,
    returnDueDate: fromDbDate(row.return_due_date),
    serviceCutoffDate: fromDbDate(row.service_cutoff_date),
    minServiceMonths: row.min_service_months,
    maxShirts: row.max_shirts,
  };
}

function toAnswer(row: UniformResponseRow) {
  return {
    poloSize: row.sizes && { id: row.sizes.id, code: row.sizes.code },
    respondedDate: fromDbDateOrNull(row.responded_date),
    receivedAt: row.received_at?.toISOString() ?? null,
    signature: row.signature_path,
    items: row.uniform_response_items.map((item) => ({
      variantId: item.variant_id,
      itemCode: item.item_variants.welfare_items.code,
      itemName: item.item_variants.welfare_items.name_th,
      sizeCode: item.item_variants.sizes.code,
      quantity: item.quantity,
    })),
  };
}

function statusOf(row: UniformResponseRow | undefined): UniformResponseStatus {
  if (!row) return 'NOT_RESPONDED';
  return row.received_at ? 'RECEIVED' : 'RESPONDED';
}

/** Maps view columns such as polo_s and shirt_f_2xl to quantities per item and size. */
function printQuantities(row: UniformPrintRow) {
  return Object.fromEntries(
    SURVEY_ITEM_CODES.map((code) => [
      code,
      PRINT_SIZES.map((size) => {
        const value = row[`${code}_${size}`.toLowerCase()];
        return value === null || value === undefined ? null : Number(value);
      }),
    ]),
  );
}

@Injectable()
export class UniformSurveysService {
  constructor(
    private readonly repository: UniformSurveysRepository,
    private readonly files: FilesService,
    private readonly formRevisions: FormRevisionsService,
  ) {}

  async list() {
    const [rows, counts] = await Promise.all([
      this.repository.list(),
      this.repository.counts(),
    ]);
    return rows.map((row) => ({
      ...toSurvey(row),
      eligibleCount: counts.eligible.get(row.id) ?? 0,
      respondedCount: counts.responded.get(row.id) ?? 0,
      receivedCount: counts.received.get(row.id) ?? 0,
    }));
  }

  async findOne(id: number) {
    return toSurvey(await this.load(id));
  }

  create(dto: CreateUniformSurveyDto) {
    return this.rejectDuplicateYear(
      this.repository.create({
        survey_year_be: dto.surveyYearBe,
        return_due_date: toDbDate(dto.returnDueDate),
        service_cutoff_date: toDbDate(dto.serviceCutoffDate),
        min_service_months: dto.minServiceMonths,
        max_shirts: dto.maxShirts,
      }),
    );
  }

  update(id: number, dto: UpdateUniformSurveyDto) {
    return this.rejectDuplicateYear(
      this.repository.update(id, {
        survey_year_be: dto.surveyYearBe,
        return_due_date: dto.returnDueDate && toDbDate(dto.returnDueDate),
        service_cutoff_date:
          dto.serviceCutoffDate && toDbDate(dto.serviceCutoffDate),
        min_service_months: dto.minServiceMonths,
        max_shirts: dto.maxShirts,
      }),
    );
  }

  async listEmployees(id: number, query: ListEligibleEmployeesDto) {
    await this.load(id);
    const [employees, responses] = await Promise.all([
      this.repository.listEmployees(id, query),
      this.repository.listResponses(id),
    ]);
    const byEmployee = new Map(responses.map((row) => [row.employee_id, row]));
    return employees.map((row) => {
      const response = byEmployee.get(Number(row.employee_id));
      return {
        employee: {
          id: Number(row.employee_id),
          code: row.employee_code,
          name: row.employee_name,
        },
        departmentName: row.department_name,
        positionName: row.position_name,
        hireDate: fromDbDateOrNull(row.hire_date),
        response: response ? toAnswer(response) : null,
        status: statusOf(response),
      };
    });
  }

  /** Order quantities per item and size across all responses. */
  async summary(id: number) {
    await this.load(id);
    const items = (await this.repository.listResponses(id)).flatMap(
      (response) => toAnswer(response).items,
    );
    return SURVEY_ITEM_CODES.flatMap((code) => {
      const ofItem = items.filter((item) => item.itemCode === code);
      if (ofItem.length === 0) return [];
      const sizes: Record<string, number> = {};
      for (const { sizeCode, quantity } of ofItem) {
        sizes[sizeCode] = (sizes[sizeCode] ?? 0) + quantity;
      }
      return {
        itemCode: code,
        itemName: ofItem[0].itemName,
        sizes,
        total: ofItem.reduce((sum, item) => sum + item.quantity, 0),
      };
    });
  }

  async saveResponse(
    id: number,
    employeeId: number,
    dto: SaveUniformResponseDto,
  ): Promise<void> {
    const survey = await this.load(id);
    const items = await this.checkItems(dto, survey.max_shirts);
    const answer = {
      polo_size_id: dto.poloSizeId ?? null,
      responded_date: toDbDate(today()),
    };
    const existing = await this.repository.findResponse(id, employeeId);
    if (existing) {
      if (
        !(await this.repository.updateUnreceived(existing.id, answer, items))
      ) {
        throw new ConflictException('รับเสื้อไปแล้ว แก้ไขคำตอบไม่ได้');
      }
      return;
    }
    const eligible = await this.repository.findEligible(id, employeeId);
    if (!eligible) {
      throw new BadRequestException('พนักงานคนนี้ไม่มีสิทธิรับเสื้อในรอบนี้');
    }
    try {
      await this.repository.createResponse(
        {
          ...answer,
          survey_id: id,
          employee_id: employeeId,
          department_id: Number(eligible.department_id),
          position_id: eligible.position_id && Number(eligible.position_id),
        },
        items,
      );
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(
          'มีผู้บันทึกคำตอบของพนักงานคนนี้ไปแล้ว กรุณาเปิดดูอีกครั้ง',
        );
      }
      throw error;
    }
  }

  async removeResponse(id: number, employeeId: number): Promise<void> {
    const response = await this.loadResponse(id, employeeId);
    if (!(await this.repository.deleteUnreceived(response.id))) {
      throw new ConflictException('รับเสื้อไปแล้ว ลบคำตอบไม่ได้');
    }
  }

  async receive(
    id: number,
    employeeId: number,
    signature: string,
  ): Promise<void> {
    const response = await this.loadResponse(id, employeeId);
    await this.files.withSignature(signature, async (name) => {
      if (!(await this.repository.markReceived(response.id, name))) {
        throw new ConflictException('พนักงานคนนี้ลงชื่อรับเสื้อไปแล้ว');
      }
    });
  }

  async print(id: number, departmentId: number) {
    const [survey, department, rows, form] = await Promise.all([
      this.findOne(id),
      this.repository.findDepartment(departmentId),
      this.repository.print(id, departmentId),
      this.formRevisions.current('FR-WL-011'),
    ]);
    if (!department) throw new NotFoundException('ไม่พบแผนก');
    return {
      form,
      survey,
      departmentName: department.name_th,
      sizes: PRINT_SIZES,
      rows: rows.map((row) => ({
        id: Number(row.response_id),
        employeeName: row.employee_name,
        positionName: row.position_name,
        poloSize: row.polo_size,
        quantities: printQuantities(row),
        totalQuantity: Number(row.total_qty),
        signature: row.signature_path,
      })),
    };
  }

  private async load(id: number): Promise<uniform_surveys> {
    const row = await this.repository.find(id);
    if (!row) throw new NotFoundException('ไม่พบรอบสำรวจ');
    return row;
  }

  private async loadResponse(id: number, employeeId: number) {
    const response = await this.repository.findResponse(id, employeeId);
    if (!response) throw new NotFoundException('พนักงานคนนี้ยังไม่ตอบ');
    return response;
  }

  private async checkItems(
    dto: SaveUniformResponseDto,
    maxShirts: number,
  ): Promise<ResponseItemData[]> {
    const total = dto.items.reduce((sum, item) => sum + item.quantity, 0);
    if (total > maxShirts) {
      throw new BadRequestException(`เลือกเสื้อได้ไม่เกิน ${maxShirts} ตัว`);
    }
    const variants = await this.repository.findVariants(
      dto.items.map((item) => item.variantId),
    );
    if (
      variants.length !== dto.items.length ||
      variants.some((v) => !SURVEY_ITEM_CODES.includes(v.welfare_items.code))
    ) {
      throw new BadRequestException('มีแบบเสื้อที่ไม่อยู่ในแบบสำรวจ');
    }
    return dto.items.map((item) => ({
      variant_id: item.variantId,
      quantity: item.quantity,
    }));
  }

  private async rejectDuplicateYear(saving: Promise<uniform_surveys>) {
    try {
      return toSurvey(await saving);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('มีรอบสำรวจของปีนี้อยู่แล้ว');
      }
      throw error;
    }
  }
}
