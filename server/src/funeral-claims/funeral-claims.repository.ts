import { Injectable } from '@nestjs/common';
import { toDbDate } from '../common/dates.js';
import { createWithNextNumber } from '../common/document-no.js';
import { pageArgs } from '../common/list-query.dto.js';
import { employeeSummary, matchEmployee } from '../common/names.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ListFuneralClaimsDto } from './dto/funeral-claims.dto.js';

const include = {
  employees: employeeSummary,
  relationships: true,
} satisfies Prisma.funeral_claimsInclude;

export type FuneralClaimRow = Prisma.funeral_claimsGetPayload<{
  include: typeof include;
}>;

/** แถวจาก v_fr_wl_002 */
export interface FuneralPrintRow {
  seq_no: number;
  notified_date: Date;
  employee_or_informant: string;
  deceased_name: string;
  relationship_name: string;
  death_date: Date;
  cremation_date: Date | null;
  hire_date: Date;
  service_text: string;
  benefit_amount: Prisma.Decimal | null;
}

@Injectable()
export class FuneralClaimsRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(query: ListFuneralClaimsDto): Promise<[FuneralClaimRow[], number]> {
    const where: Prisma.funeral_claimsWhereInput = {
      claim_year_be: query.yearBe,
      ...(query.q && {
        OR: [
          { deceased_name: { contains: query.q } },
          { employees: matchEmployee(query.q) },
        ],
      }),
      ...(query.status && {
        benefit_amount: query.status === 'SETTLED' ? { not: null } : null,
      }),
    };
    return Promise.all([
      this.prisma.funeral_claims.findMany({
        where,
        include,
        orderBy: [{ claim_year_be: 'desc' }, { seq_no: 'desc' }],
        ...pageArgs(query),
      }),
      this.prisma.funeral_claims.count({ where }),
    ]);
  }

  find(id: number): Promise<FuneralClaimRow | null> {
    return this.prisma.funeral_claims.findUnique({ where: { id }, include });
  }

  findEmployee(id: number) {
    return this.prisma.employees.findUnique({
      where: { id },
      select: { hire_date: true },
    });
  }

  /** ออกเลขลำดับต่อปี */
  async create(
    data: Omit<Prisma.funeral_claimsUncheckedCreateInput, 'seq_no'>,
  ): Promise<number> {
    const { claim_year_be } = data;
    const row = await createWithNextNumber(
      async () => {
        const { _max } = await this.prisma.funeral_claims.aggregate({
          where: { claim_year_be },
          _max: { seq_no: true },
        });
        return _max.seq_no;
      },
      (seq_no) =>
        this.prisma.funeral_claims.create({ data: { ...data, seq_no } }),
    );
    return row.id;
  }

  async updateUnsettled(
    id: number,
    data: Prisma.funeral_claimsUncheckedUpdateManyInput,
  ): Promise<boolean> {
    const { count } = await this.prisma.funeral_claims.updateMany({
      where: { id, benefit_amount: null },
      data,
    });
    return count > 0;
  }

  async setBenefit(id: number, benefit_amount: number | null): Promise<void> {
    await this.prisma.funeral_claims.update({
      where: { id },
      data: { benefit_amount },
    });
  }

  async deleteUnsettled(id: number): Promise<boolean> {
    const { count } = await this.prisma.funeral_claims.deleteMany({
      where: { id, benefit_amount: null },
    });
    return count > 0;
  }

  /** อัตราที่ใช้ ณ วันที่เสียชีวิต ตามความสัมพันธ์และอายุงาน */
  findRate(relationship_code: string, serviceMonths: number, date: string) {
    const on = toDbDate(date);
    return this.prisma.funeral_benefit_rates.findFirst({
      where: {
        relationship_code,
        min_service_months: { lte: serviceMonths },
        effective_from: { lte: on },
        AND: [
          {
            OR: [
              { max_service_months: null },
              { max_service_months: { gt: serviceMonths } },
            ],
          },
          { OR: [{ effective_to: null }, { effective_to: { gte: on } }] },
        ],
      },
    });
  }

  print(year: number): Promise<FuneralPrintRow[]> {
    return this.prisma.$queryRaw<FuneralPrintRow[]>`
      SELECT * FROM v_fr_wl_002 WHERE claim_year_be = ${year} ORDER BY seq_no`;
  }
}
