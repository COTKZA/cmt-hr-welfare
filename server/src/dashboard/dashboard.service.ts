import { Injectable } from '@nestjs/common';
import {
  fromDbDate,
  toBuddhistYear,
  toDbDate,
  today,
} from '../common/dates.js';
import { toMoneyOrNull } from '../common/money.js';
import { employeeName, employeeSummary } from '../common/names.js';
import type { Prisma } from '../generated/prisma/client.js';
import { memoNo } from '../memos/memos.mapper.js';
import { PrismaService } from '../prisma/prisma.service.js';

/** แสดงงานค้างแต่ละประเภทไม่เกินจำนวนนี้ ที่เหลือดูจากหน้ารายการ */
const PENDING_LIMIT = 5;

export interface PendingGroup {
  total: number;
  items: { id: number; title: string; date: string }[];
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async get() {
    const [pending, summary] = await Promise.all([
      this.pending(),
      this.summary(),
    ]);
    return { pending, summary };
  }

  private async pending() {
    const [
      memosToReview,
      memosToApprove,
      sickVisitsToApprove,
      sickVisitsToReceive,
      funeralClaimsToSettle,
      newHireIssuesToReceive,
    ] = await Promise.all([
      this.memos({ reviewed_at: null, approved_at: null }),
      this.memos({ reviewed_at: { not: null }, approved_at: null }),
      this.sickVisits({ approved_date: null }),
      this.sickVisits({ approved_date: { not: null }, received_at: null }),
      this.unsettledClaims(),
      this.unreceivedIssues(),
    ]);
    return {
      memosToReview,
      memosToApprove,
      sickVisitsToApprove,
      sickVisitsToReceive,
      funeralClaimsToSettle,
      newHireIssuesToReceive,
    };
  }

  private async memos(where: Prisma.memosWhereInput): Promise<PendingGroup> {
    const [total, rows] = await Promise.all([
      this.prisma.memos.count({ where }),
      this.prisma.memos.findMany({
        where,
        include: { departments: true },
        orderBy: { id: 'asc' },
        take: PENDING_LIMIT,
      }),
    ]);
    return {
      total,
      items: rows.map((row) => ({
        id: row.id,
        title: `${memoNo(row.departments.code, row)} ${row.subject}`,
        date: today(row.created_at),
      })),
    };
  }

  private async sickVisits(
    where: Prisma.sick_visitsWhereInput,
  ): Promise<PendingGroup> {
    const [total, rows] = await Promise.all([
      this.prisma.sick_visits.count({ where }),
      this.prisma.sick_visits.findMany({
        where,
        select: { id: true, visit_date: true, employees: employeeSummary },
        orderBy: { visit_date: 'asc' },
        take: PENDING_LIMIT,
      }),
    ]);
    return {
      total,
      items: rows.map((row) => ({
        id: row.id,
        title: employeeName(row.employees),
        date: fromDbDate(row.visit_date),
      })),
    };
  }

  private async unsettledClaims(): Promise<PendingGroup> {
    const where = { benefit_amount: null };
    const [total, rows] = await Promise.all([
      this.prisma.funeral_claims.count({ where }),
      this.prisma.funeral_claims.findMany({
        where,
        include: { employees: employeeSummary },
        orderBy: { notified_date: 'asc' },
        take: PENDING_LIMIT,
      }),
    ]);
    return {
      total,
      items: rows.map((row) => ({
        id: row.id,
        title: `${employeeName(row.employees)} (ผู้เสียชีวิต: ${row.deceased_name})`,
        date: fromDbDate(row.notified_date),
      })),
    };
  }

  private async unreceivedIssues(): Promise<PendingGroup> {
    const where = { received_at: null };
    const [total, rows] = await Promise.all([
      this.prisma.new_hire_issues.count({ where }),
      this.prisma.new_hire_issues.findMany({
        where,
        include: { employees: employeeSummary },
        orderBy: { issue_date: 'asc' },
        take: PENDING_LIMIT,
      }),
    ]);
    return {
      total,
      items: rows.map((row) => ({
        id: row.id,
        title: employeeName(row.employees),
        date: fromDbDate(row.issue_date),
      })),
    };
  }

  /** ตัวเลขของปีปฏิทินปัจจุบัน */
  private async summary() {
    const now = today();
    const year = now.slice(0, 4);
    const inYear = {
      gte: toDbDate(`${year}-01-01`),
      lte: toDbDate(`${year}-12-31`),
    };
    const [activeEmployees, funeral, visits, newHireCount, survey] =
      await Promise.all([
        this.prisma.employees.count({
          where: {
            OR: [{ end_date: null }, { end_date: { gt: toDbDate(now) } }],
          },
        }),
        this.prisma.funeral_claims.aggregate({
          where: { claim_year_be: toBuddhistYear(now) },
          _count: true,
          _sum: { benefit_amount: true },
        }),
        this.prisma.sick_visits.aggregate({
          where: { visit_date: inYear },
          _count: true,
          _sum: { visit_cost: true },
        }),
        this.prisma.new_hire_issues.count({ where: { issue_date: inYear } }),
        this.prisma.uniform_surveys.findFirst({
          orderBy: { survey_year_be: 'desc' },
          include: { _count: { select: { uniform_responses: true } } },
        }),
      ]);
    return {
      yearBe: toBuddhistYear(now),
      activeEmployees,
      funeralCount: funeral._count,
      funeralAmount: toMoneyOrNull(funeral._sum.benefit_amount) ?? 0,
      sickVisitCount: visits._count,
      sickVisitAmount: toMoneyOrNull(visits._sum.visit_cost) ?? 0,
      newHireCount,
      latestSurvey: survey && {
        id: survey.id,
        yearBe: survey.survey_year_be,
        respondedCount: survey._count.uniform_responses,
      },
    };
  }
}
