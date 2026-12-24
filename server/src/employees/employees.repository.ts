import { Injectable } from '@nestjs/common';
import { toDbDate, today } from '../common/dates.js';
import { pageArgs } from '../common/list-query.dto.js';
import { matchEmployee } from '../common/names.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ListEmployeesDto } from './dto/employees.dto.js';

const withUnits = {
  companies: true,
  departments: true,
  positions: true,
} satisfies Prisma.employeesInclude;

export type EmployeeRow = Prisma.employeesGetPayload<{
  include: typeof withUnits;
}>;

@Injectable()
export class EmployeesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListEmployeesDto): Promise<[EmployeeRow[], number]> {
    const now = toDbDate(today());
    const where: Prisma.employeesWhereInput = {
      company_id: query.companyId,
      department_id: query.departmentId,
      position_id: query.positionId,
      employee_type: query.employeeType,
      ...(query.q && matchEmployee(query.q)),
      ...(query.status === 'ACTIVE' && {
        OR: [{ end_date: null }, { end_date: { gt: now } }],
      }),
      ...(query.status === 'LEFT' && { end_date: { lte: now } }),
    };
    return Promise.all([
      this.prisma.employees.findMany({
        where,
        include: withUnits,
        orderBy: [{ employee_code: 'asc' }, { id: 'asc' }],
        ...pageArgs(query),
      }),
      this.prisma.employees.count({ where }),
    ]);
  }

  find(id: number): Promise<EmployeeRow | null> {
    return this.prisma.employees.findUnique({
      where: { id },
      include: withUnits,
    });
  }

  create(data: Prisma.employeesUncheckedCreateInput): Promise<EmployeeRow> {
    return this.prisma.employees.create({ data, include: withUnits });
  }

  update(
    id: number,
    data: Prisma.employeesUncheckedUpdateInput,
  ): Promise<EmployeeRow> {
    return this.prisma.employees.update({
      where: { id },
      data,
      include: withUnits,
    });
  }

  /** เอกสารสวัสดิการทุกประเภทของพนักงานคนเดียว */
  welfareHistory(employee_id: number) {
    const where = { employee_id };
    return Promise.all([
      this.prisma.funeral_claims.findMany({
        where,
        include: { relationships: true },
      }),
      this.prisma.sick_visits.findMany({
        where,
        omit: { illness_cause: true },
      }),
      this.prisma.new_hire_issues.findMany({
        where,
        include: { new_hire_issue_items: true },
      }),
      this.prisma.uniform_responses.findMany({
        where,
        include: { uniform_surveys: true, uniform_response_items: true },
      }),
    ]);
  }
}
