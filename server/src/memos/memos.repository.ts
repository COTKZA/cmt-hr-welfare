import { Injectable } from '@nestjs/common';
import { createWithNextNumber } from '../common/document-no.js';
import { pageArgs } from '../common/list-query.dto.js';
import { employeeSummary } from '../common/names.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ListMemosDto, MemoStatus } from './dto/list-memos.dto.js';

const userName = { select: { id: true, full_name: true } } as const;

const listInclude = {
  departments: true,
  users_memos_prepared_byTousers: userName,
} satisfies Prisma.memosInclude;

const detailInclude = {
  ...listInclude,
  users_memos_reviewed_byTousers: userName,
  users_memos_approved_byTousers: userName,
  sick_visits: { select: { id: true, visit_date: true } },
  memo_responses: {
    orderBy: { id: 'asc' },
    include: {
      employees: employeeSummary,
      users: userName,
      positions_memo_responses_handled_position_idTopositions: true,
      positions_memo_responses_closed_position_idTopositions: true,
    },
  },
} satisfies Prisma.memosInclude;

export type MemoListRow = Prisma.memosGetPayload<{
  include: typeof listInclude;
}>;
export type MemoRow = Prisma.memosGetPayload<{ include: typeof detailInclude }>;
export type MemoResponseRow = MemoRow['memo_responses'][number];

const statusWhere: Record<MemoStatus, Prisma.memosWhereInput> = {
  WAITING_REVIEW: { reviewed_at: null, approved_at: null },
  WAITING_APPROVAL: { reviewed_at: { not: null }, approved_at: null },
  APPROVED: { approved_at: { not: null } },
};

@Injectable()
export class MemosRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(query: ListMemosDto): Promise<[MemoListRow[], number]> {
    const where: Prisma.memosWhereInput = {
      memo_year_be: query.yearBe,
      department_id: query.departmentId,
      ...(query.q && {
        OR: [
          { subject: { contains: query.q } },
          { to_text: { contains: query.q } },
        ],
      }),
      ...(query.status && statusWhere[query.status]),
    };
    return Promise.all([
      this.prisma.memos.findMany({
        where,
        include: listInclude,
        orderBy: { id: 'desc' },
        ...pageArgs(query),
      }),
      this.prisma.memos.count({ where }),
    ]);
  }

  find(id: number): Promise<MemoRow | null> {
    return this.prisma.memos.findUnique({
      where: { id },
      include: detailInclude,
    });
  }

  /** Numbered per department and year. Links the sick visit in the same transaction. */
  create(
    data: Omit<Prisma.memosUncheckedCreateInput, 'seq_no'>,
    sickVisitId: number | null,
  ): Promise<number> {
    const { department_id, memo_year_be } = data;
    return createWithNextNumber(
      async () => {
        const { _max } = await this.prisma.memos.aggregate({
          where: { department_id, memo_year_be },
          _max: { seq_no: true },
        });
        return _max.seq_no;
      },
      (seq_no) =>
        this.prisma.$transaction(async (tx) => {
          const memo = await tx.memos.create({ data: { ...data, seq_no } });
          if (sickVisitId !== null) {
            await tx.sick_visits.update({
              where: { id: sickVisitId },
              data: { memo_id: memo.id },
            });
          }
          return memo.id;
        }),
    );
  }

  /** Updates only while `condition` still holds; returns false if someone else changed it first. */
  async updateIf(
    id: number,
    condition: Prisma.memosWhereInput,
    data: Prisma.memosUncheckedUpdateManyInput,
  ): Promise<boolean> {
    const { count } = await this.prisma.memos.updateMany({
      where: { ...condition, id },
      data,
    });
    return count > 0;
  }

  async deleteUnapproved(id: number): Promise<boolean> {
    const { count } = await this.prisma.memos.deleteMany({
      where: { id, approved_at: null },
    });
    return count > 0;
  }

  /** The handler's current position, copied onto the document when signed. */
  findEmployee(id: number) {
    return this.prisma.employees.findUnique({
      where: { id },
      select: { position_id: true },
    });
  }

  async createResponse(
    data: Prisma.memo_responsesUncheckedCreateInput,
  ): Promise<void> {
    await this.prisma.memo_responses.create({ data });
  }

  /** Only open responses can be edited. */
  async updateOpenResponse(
    memo_id: number,
    id: number,
    data: Prisma.memo_responsesUncheckedUpdateManyInput,
  ): Promise<boolean> {
    const { count } = await this.prisma.memo_responses.updateMany({
      where: { id, memo_id, closed_date: null },
      data,
    });
    return count > 0;
  }
}
