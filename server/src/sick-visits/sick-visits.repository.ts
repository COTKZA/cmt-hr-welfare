import { Injectable } from '@nestjs/common';
import { toDbDate } from '../common/dates.js';
import { pageArgs } from '../common/list-query.dto.js';
import { employeeSummary, matchEmployee } from '../common/names.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  ListSickVisitsDto,
  SickVisitStatus,
} from './dto/sick-visits.dto.js';

const include = {
  employees: employeeSummary,
  departments: true,
  users: { select: { full_name: true } },
  memos: {
    select: {
      id: true,
      memo_year_be: true,
      seq_no: true,
      departments: { select: { code: true } },
    },
  },
} satisfies Prisma.sick_visitsInclude;

export type SickVisitRow = Prisma.sick_visitsGetPayload<{
  include: typeof include;
}>;

/** Row of v_fr_wl_007. */
export interface SickVisitPrintRow {
  sick_visit_id: number;
  approved_date: Date | null;
  first_name: string;
  last_name: string;
  department_name: string;
  visit_cost: Prisma.Decimal;
  visit_date: Date;
  illness_cause: string;
  received_by_name: string | null;
  signature_path: string | null;
}

const statusWhere: Record<SickVisitStatus, Prisma.sick_visitsWhereInput> = {
  WAITING_APPROVAL: { approved_date: null },
  WAITING_RECEIPT: { approved_date: { not: null }, received_at: null },
  RECEIVED: { received_at: { not: null } },
};

@Injectable()
export class SickVisitsRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(query: ListSickVisitsDto): Promise<[SickVisitRow[], number]> {
    const where: Prisma.sick_visitsWhereInput = {
      department_id: query.departmentId,
      visit_date: {
        gte: query.from && toDbDate(query.from),
        lte: query.to && toDbDate(query.to),
      },
      ...(query.q && { employees: matchEmployee(query.q) }),
      ...(query.status && statusWhere[query.status]),
    };
    return Promise.all([
      this.prisma.sick_visits.findMany({
        where,
        include,
        orderBy: [{ visit_date: 'desc' }, { id: 'desc' }],
        ...pageArgs(query),
      }),
      this.prisma.sick_visits.count({ where }),
    ]);
  }

  find(id: number): Promise<SickVisitRow | null> {
    return this.prisma.sick_visits.findUnique({ where: { id }, include });
  }

  findEmployee(id: number) {
    return this.prisma.employees.findUnique({
      where: { id },
      select: { department_id: true },
    });
  }

  create(data: Prisma.sick_visitsUncheckedCreateInput): Promise<SickVisitRow> {
    return this.prisma.sick_visits.create({ data, include });
  }

  async updateIf(
    id: number,
    condition: Prisma.sick_visitsWhereInput,
    data: Prisma.sick_visitsUncheckedUpdateManyInput,
  ): Promise<boolean> {
    const { count } = await this.prisma.sick_visits.updateMany({
      where: { ...condition, id },
      data,
    });
    return count > 0;
  }

  async linkMemo(id: number, memo_id: number | null): Promise<void> {
    await this.prisma.sick_visits.update({ where: { id }, data: { memo_id } });
  }

  async deleteUnapproved(id: number): Promise<boolean> {
    const { count } = await this.prisma.sick_visits.deleteMany({
      where: { id, approved_date: null },
    });
    return count > 0;
  }

  print(from: string, to: string): Promise<SickVisitPrintRow[]> {
    return this.prisma.$queryRaw<SickVisitPrintRow[]>`
      SELECT f.*, s.signature_path
      FROM v_fr_wl_007 f
      JOIN sick_visits s ON s.id = f.sick_visit_id
      WHERE f.visit_date BETWEEN ${from} AND ${to}
      ORDER BY f.visit_date, f.sick_visit_id`;
  }
}
