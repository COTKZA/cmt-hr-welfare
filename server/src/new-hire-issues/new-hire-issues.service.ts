import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { fromDbDate, toDbDate } from '../common/dates.js';
import { isUniqueViolation } from '../common/document-no.js';
import { toPage } from '../common/list-query.dto.js';
import { toMoney, toMoneyOrNull } from '../common/money.js';
import { toEmployeeSummary } from '../common/names.js';
import { FilesService } from '../files/files.service.js';
import { FormRevisionsService } from '../form-revisions/form-revisions.service.js';
import { SURVEY_ONLY_ITEM_CODES } from '../welfare-items/item-codes.js';
import type {
  IssueItemDto,
  ListNewHireIssuesDto,
  SaveNewHireIssueDto,
} from './dto/new-hire-issues.dto.js';
import {
  type IssueItemData,
  type NewHireIssueRow,
  NewHireIssuesRepository,
} from './new-hire-issues.repository.js';

function toResponse(row: NewHireIssueRow) {
  const items = row.new_hire_issue_items.map((item) => ({
    variantId: item.variant_id,
    itemName: item.item_variants.welfare_items.name_th,
    category: item.item_variants.welfare_items.category,
    sizeCode: item.item_variants.sizes.code,
    quantity: item.quantity,
    unitPrice: toMoney(item.unit_price),
    lineTotal: toMoneyOrNull(item.line_total) ?? 0,
  }));
  const quantityOf = (category: 'SHIRT' | 'BOTTLE') =>
    items
      .filter((item) => item.category === category)
      .reduce((sum, item) => sum + item.quantity, 0);
  return {
    id: row.id,
    issueDate: fromDbDate(row.issue_date),
    employee: toEmployeeSummary(row.employees),
    department: { id: row.departments.id, nameTh: row.departments.name_th },
    position: row.positions && {
      id: row.positions.id,
      nameTh: row.positions.name_th,
    },
    items,
    shirtQuantity: quantityOf('SHIRT'),
    bottleQuantity: quantityOf('BOTTLE'),
    totalPrice: items.reduce((sum, item) => sum + item.lineTotal, 0),
    receivedAt: row.received_at?.toISOString() ?? null,
    signature: row.signature_path,
    status: row.received_at ? 'RECEIVED' : 'WAITING_RECEIPT',
  };
}

@Injectable()
export class NewHireIssuesService {
  constructor(
    private readonly repository: NewHireIssuesRepository,
    private readonly files: FilesService,
    private readonly formRevisions: FormRevisionsService,
  ) {}

  async list(query: ListNewHireIssuesDto) {
    const [rows, total] = await this.repository.list(query);
    return toPage(rows.map(toResponse), total, query);
  }

  async findOne(id: number) {
    return toResponse(await this.load(id));
  }

  async create(dto: SaveNewHireIssueDto) {
    const id = await this.rejectSecondIssue(
      this.repository.create(
        await this.toColumns(dto),
        await this.priceItems(dto.items, new Map()),
      ),
    );
    return this.findOne(id);
  }

  /** Existing items keep their stored price; new items use the current one. */
  async update(id: number, dto: SaveNewHireIssueDto) {
    const row = await this.load(id);
    const savedPrices = new Map(
      row.new_hire_issue_items.map((item) => [
        item.variant_id,
        toMoney(item.unit_price),
      ]),
    );
    const updated = await this.rejectSecondIssue(
      this.repository.updateUnreceived(
        id,
        await this.toColumns(dto),
        await this.priceItems(dto.items, savedPrices),
      ),
    );
    if (!updated) {
      throw new ConflictException('รายการที่ลงชื่อรับแล้วแก้ไขไม่ได้');
    }
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.load(id);
    if (!(await this.repository.deleteUnreceived(id))) {
      throw new ConflictException('รายการที่ลงชื่อรับแล้วลบไม่ได้');
    }
  }

  async receive(id: number, signature: string) {
    await this.load(id);
    await this.files.withSignature(signature, async (name) => {
      if (!(await this.repository.markReceived(id, name))) {
        throw new ConflictException('รายการนี้ลงชื่อรับไปแล้ว');
      }
    });
    return this.findOne(id);
  }

  async print(date: string) {
    const [rows, form] = await Promise.all([
      this.repository.print(date),
      this.formRevisions.current('FR-WL-003'),
    ]);
    return {
      form,
      rows: rows.map((row) => ({
        id: Number(row.issue_id),
        employeeCode: row.employee_code,
        employeeName: row.employee_name,
        positionName: row.position_name,
        departmentName: row.department_name,
        sizes: {
          POLO_M: row.polo_m,
          POLO_F: row.polo_f,
          THAI_M: row.thai_m,
          THAI_F: row.thai_f,
          SHIRT_M: row.shirt_m,
          SHIRT_F: row.shirt_f,
          SHOP: row.shop,
          TSHIRT: row.tshirt,
          SPORT: row.sport,
        },
        shirtQuantity: Number(row.shirt_qty),
        bottleQuantity: Number(row.bottle_qty),
        totalPrice: Number(row.total_price),
        signature: row.signature_path,
      })),
    };
  }

  private async load(id: number): Promise<NewHireIssueRow> {
    const row = await this.repository.find(id);
    if (!row) throw new NotFoundException('ไม่พบรายการเบิก');
    return row;
  }

  private async toColumns(dto: SaveNewHireIssueDto) {
    const employee = await this.repository.findEmployee(dto.employeeId);
    if (!employee) throw new BadRequestException('ไม่พบพนักงาน');
    return {
      issue_date: toDbDate(dto.issueDate),
      employee_id: dto.employeeId,
      department_id: employee.department_id,
      position_id: employee.position_id,
    };
  }

  private async priceItems(
    items: IssueItemDto[],
    savedPrices: Map<number, number>,
  ): Promise<IssueItemData[]> {
    const variants = new Map(
      (
        await this.repository.findVariants(items.map((item) => item.variantId))
      ).map((variant) => [variant.id, variant]),
    );
    return items.map(({ variantId, quantity }) => {
      const variant = variants.get(variantId);
      if (
        !variant ||
        SURVEY_ONLY_ITEM_CODES.includes(variant.welfare_items.code)
      ) {
        throw new BadRequestException('มีสิ่งของที่เบิกในแบบฟอร์มนี้ไม่ได้');
      }
      const price =
        savedPrices.get(variantId) ?? toMoneyOrNull(variant.current_price);
      if (price === null) {
        throw new BadRequestException(
          `ยังไม่ได้กำหนดราคา ${variant.welfare_items.name_th} ไซซ์ ${variant.sizes.code}`,
        );
      }
      return { variant_id: variantId, quantity, unit_price: price };
    });
  }

  private async rejectSecondIssue<T>(saving: Promise<T>): Promise<T> {
    try {
      return await saving;
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(
          'พนักงานคนนี้มีรายการเบิกแล้ว สิทธิพนักงานใหม่เบิกได้ครั้งเดียว',
        );
      }
      throw error;
    }
  }
}
