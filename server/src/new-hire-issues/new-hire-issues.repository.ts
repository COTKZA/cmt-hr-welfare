import { Injectable } from '@nestjs/common';
import { toDbDate } from '../common/dates.js';
import { pageArgs } from '../common/list-query.dto.js';
import { employeeSummary, matchEmployee } from '../common/names.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ListNewHireIssuesDto } from './dto/new-hire-issues.dto.js';

const include = {
  employees: employeeSummary,
  departments: true,
  positions: true,
  new_hire_issue_items: {
    include: {
      item_variants: { include: { welfare_items: true, sizes: true } },
    },
    orderBy: { id: 'asc' },
  },
} satisfies Prisma.new_hire_issuesInclude;

export type NewHireIssueRow = Prisma.new_hire_issuesGetPayload<{
  include: typeof include;
}>;

export type IssueItemData = Omit<
  Prisma.new_hire_issue_itemsUncheckedCreateInput,
  'issue_id' | 'line_total'
>;

/** Row of v_fr_wl_003. */
export interface NewHirePrintRow {
  issue_id: number;
  employee_code: string;
  employee_name: string;
  position_name: string | null;
  department_name: string;
  polo_m: string | null;
  polo_f: string | null;
  thai_m: string | null;
  thai_f: string | null;
  shirt_m: string | null;
  shirt_f: string | null;
  shop: string | null;
  tshirt: string | null;
  sport: string | null;
  shirt_qty: Prisma.Decimal;
  bottle_qty: Prisma.Decimal;
  total_price: Prisma.Decimal;
  signature_path: string | null;
}

@Injectable()
export class NewHireIssuesRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(query: ListNewHireIssuesDto): Promise<[NewHireIssueRow[], number]> {
    const where: Prisma.new_hire_issuesWhereInput = {
      department_id: query.departmentId,
      issue_date: {
        gte: query.from && toDbDate(query.from),
        lte: query.to && toDbDate(query.to),
      },
      ...(query.q && { employees: matchEmployee(query.q) }),
      ...(query.status && {
        received_at: query.status === 'RECEIVED' ? { not: null } : null,
      }),
    };
    return Promise.all([
      this.prisma.new_hire_issues.findMany({
        where,
        include,
        orderBy: [{ issue_date: 'desc' }, { id: 'desc' }],
        ...pageArgs(query),
      }),
      this.prisma.new_hire_issues.count({ where }),
    ]);
  }

  find(id: number): Promise<NewHireIssueRow | null> {
    return this.prisma.new_hire_issues.findUnique({ where: { id }, include });
  }

  findEmployee(id: number) {
    return this.prisma.employees.findUnique({
      where: { id },
      select: { department_id: true, position_id: true },
    });
  }

  findVariants(ids: number[]) {
    return this.prisma.item_variants.findMany({
      where: { id: { in: ids } },
      include: { welfare_items: true, sizes: true },
    });
  }

  async create(
    data: Prisma.new_hire_issuesUncheckedCreateInput,
    items: IssueItemData[],
  ): Promise<number> {
    const row = await this.prisma.new_hire_issues.create({
      data: { ...data, new_hire_issue_items: { create: items } },
    });
    return row.id;
  }

  /** Replaces all items. Returns false if already received. */
  updateUnreceived(
    id: number,
    data: Prisma.new_hire_issuesUncheckedUpdateManyInput,
    items: IssueItemData[],
  ): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const { count } = await tx.new_hire_issues.updateMany({
        where: { id, received_at: null },
        data,
      });
      if (count === 0) return false;
      await tx.new_hire_issue_items.deleteMany({ where: { issue_id: id } });
      await tx.new_hire_issue_items.createMany({
        data: items.map((item) => ({ ...item, issue_id: id })),
      });
      return true;
    });
  }

  async markReceived(id: number, signature_path: string): Promise<boolean> {
    const { count } = await this.prisma.new_hire_issues.updateMany({
      where: { id, received_at: null },
      data: { received_at: new Date(), signature_path },
    });
    return count > 0;
  }

  async deleteUnreceived(id: number): Promise<boolean> {
    const { count } = await this.prisma.new_hire_issues.deleteMany({
      where: { id, received_at: null },
    });
    return count > 0;
  }

  print(date: string): Promise<NewHirePrintRow[]> {
    return this.prisma.$queryRaw<NewHirePrintRow[]>`
      SELECT f.*, n.signature_path
      FROM v_fr_wl_003 f
      JOIN new_hire_issues n ON n.id = f.issue_id
      WHERE f.issue_date = ${date}
      ORDER BY f.employee_code`;
  }
}
