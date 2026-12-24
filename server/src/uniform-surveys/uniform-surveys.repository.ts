import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ListEligibleEmployeesDto } from './dto/uniform-surveys.dto.js';

const responseInclude = {
  sizes: true,
  uniform_response_items: {
    include: {
      item_variants: { include: { welfare_items: true, sizes: true } },
    },
    orderBy: { id: 'asc' },
  },
} satisfies Prisma.uniform_responsesInclude;

export type UniformResponseRow = Prisma.uniform_responsesGetPayload<{
  include: typeof responseInclude;
}>;

export interface EligibleEmployeeRow {
  employee_id: number;
  employee_code: string;
  employee_name: string;
  department_name: string;
  position_name: string | null;
  hire_date: Date | null;
}

/** Row of v_fr_wl_011. Quantities per item and size are read by column name. */
export interface UniformPrintRow {
  response_id: number;
  employee_name: string;
  position_name: string | null;
  polo_size: string | null;
  total_qty: Prisma.Decimal;
  signature_path: string | null;
  [column: string]: unknown;
}

export interface ResponseItemData {
  variant_id: number;
  quantity: number;
}

@Injectable()
export class UniformSurveysRepository {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.uniform_surveys.findMany({
      orderBy: { survey_year_be: 'desc' },
    });
  }

  find(id: number) {
    return this.prisma.uniform_surveys.findUnique({ where: { id } });
  }

  create(data: Prisma.uniform_surveysCreateInput) {
    return this.prisma.uniform_surveys.create({ data });
  }

  update(id: number, data: Prisma.uniform_surveysUpdateInput) {
    return this.prisma.uniform_surveys.update({ where: { id }, data });
  }

  /** Eligible, responded and received counts for every survey. */
  async counts() {
    const [eligible, responded, received] = await Promise.all([
      this.prisma.$queryRaw<{ survey_id: number; n: bigint }[]>`
        SELECT survey_id, COUNT(*) AS n
        FROM v_uniform_eligible_employees GROUP BY survey_id`,
      this.prisma.uniform_responses.groupBy({
        by: ['survey_id'],
        _count: true,
      }),
      this.prisma.uniform_responses.groupBy({
        by: ['survey_id'],
        where: { received_at: { not: null } },
        _count: true,
      }),
    ]);
    const countOf = (rows: { survey_id: number; _count: number }[]) =>
      new Map(rows.map((row) => [row.survey_id, row._count]));
    return {
      eligible: new Map(
        eligible.map((row) => [Number(row.survey_id), Number(row.n)]),
      ),
      responded: countOf(responded),
      received: countOf(received),
    };
  }

  /**
   * Eligible employees, plus anyone who already responded.
   * Respondents show their department and position at the time of the survey.
   */
  listEmployees(
    surveyId: number,
    query: ListEligibleEmployeesDto,
  ): Promise<EligibleEmployeeRow[]> {
    const conditions = [
      Prisma.sql`(v.employee_id IS NOT NULL OR r.id IS NOT NULL)`,
    ];
    if (query.departmentId !== undefined) {
      conditions.push(Prisma.sql`d.id = ${query.departmentId}`);
    }
    for (const word of query.q?.split(/\s+/).filter(Boolean) ?? []) {
      const like = `%${word.replace(/[\\%_]/g, '\\$&')}%`;
      conditions.push(Prisma.sql`(e.first_name LIKE ${like}
        OR e.last_name LIKE ${like} OR e.employee_code LIKE ${like})`);
    }
    if (query.status === 'NOT_RESPONDED') {
      conditions.push(Prisma.sql`r.id IS NULL`);
    } else if (query.status === 'RESPONDED') {
      conditions.push(Prisma.sql`r.id IS NOT NULL AND r.received_at IS NULL`);
    } else if (query.status === 'RECEIVED') {
      conditions.push(Prisma.sql`r.received_at IS NOT NULL`);
    }
    return this.prisma.$queryRaw<EligibleEmployeeRow[]>`
      SELECT e.id AS employee_id, e.employee_code,
             CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
             d.name_th AS department_name, p.name_th AS position_name,
             e.hire_date
      FROM employees e
      LEFT JOIN v_uniform_eligible_employees v
        ON v.employee_id = e.id AND v.survey_id = ${surveyId}
      LEFT JOIN uniform_responses r
        ON r.employee_id = e.id AND r.survey_id = ${surveyId}
      JOIN departments d ON d.id = COALESCE(r.department_id, e.department_id)
      LEFT JOIN positions p
        ON p.id = IF(r.id IS NULL, e.position_id, r.position_id)
      WHERE ${Prisma.join(conditions, ' AND ')}
      ORDER BY d.code, e.employee_code`;
  }

  listResponses(survey_id: number): Promise<UniformResponseRow[]> {
    return this.prisma.uniform_responses.findMany({
      where: { survey_id },
      include: responseInclude,
    });
  }

  async findEligible(surveyId: number, employeeId: number) {
    const rows = await this.prisma.$queryRaw<
      { department_id: number; position_id: number | null }[]
    >`
      SELECT department_id, position_id FROM v_uniform_eligible_employees
      WHERE survey_id = ${surveyId} AND employee_id = ${employeeId}`;
    return rows.at(0) ?? null;
  }

  findResponse(survey_id: number, employee_id: number) {
    return this.prisma.uniform_responses.findUnique({
      where: { survey_id_employee_id: { survey_id, employee_id } },
    });
  }

  findVariants(ids: number[]) {
    return this.prisma.item_variants.findMany({
      where: { id: { in: ids } },
      include: { welfare_items: true },
    });
  }

  async createResponse(
    data: Prisma.uniform_responsesUncheckedCreateInput,
    items: ResponseItemData[],
  ): Promise<void> {
    await this.prisma.uniform_responses.create({
      data: { ...data, uniform_response_items: { create: items } },
    });
  }

  /** Replaces the whole response. Returns false if already received. */
  updateUnreceived(
    id: number,
    data: Prisma.uniform_responsesUncheckedUpdateManyInput,
    items: ResponseItemData[],
  ): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const { count } = await tx.uniform_responses.updateMany({
        where: { id, received_at: null },
        data,
      });
      if (count === 0) return false;
      await tx.uniform_response_items.deleteMany({
        where: { response_id: id },
      });
      await tx.uniform_response_items.createMany({
        data: items.map((item) => ({ ...item, response_id: id })),
      });
      return true;
    });
  }

  async markReceived(id: number, signature_path: string): Promise<boolean> {
    const { count } = await this.prisma.uniform_responses.updateMany({
      where: { id, received_at: null },
      data: { received_at: new Date(), signature_path },
    });
    return count > 0;
  }

  async deleteUnreceived(id: number): Promise<boolean> {
    const { count } = await this.prisma.uniform_responses.deleteMany({
      where: { id, received_at: null },
    });
    return count > 0;
  }

  print(surveyId: number, departmentId: number): Promise<UniformPrintRow[]> {
    return this.prisma.$queryRaw<UniformPrintRow[]>`
      SELECT f.*, r.signature_path
      FROM v_fr_wl_011 f
      JOIN uniform_responses r ON r.id = f.response_id
      WHERE r.survey_id = ${surveyId} AND r.department_id = ${departmentId}
      ORDER BY f.employee_name`;
  }

  findDepartment(id: number) {
    return this.prisma.departments.findUnique({ where: { id } });
  }
}
