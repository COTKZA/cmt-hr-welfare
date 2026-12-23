import {
  ChevronRight,
  CircleCheckBig,
  FileText,
  Flower2,
  Gift,
  HeartPulse,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router";
import EmptyState from "@/components/common/EmptyState";
import { formatDate } from "@/utils/date";
import { formatNumber } from "@/utils/money";
import type { DashboardData, PendingGroup } from "@/types/dashboard";

const groups: Record<
  keyof DashboardData["pending"],
  {
    title: string;
    icon: LucideIcon;
    list: string;
    item: (id: number) => string;
  }
> = {
  memosToReview: {
    title: "Memo รอทบทวน",
    icon: FileText,
    list: "/memos?status=WAITING_REVIEW",
    item: (id) => `/memos/${id}`,
  },
  memosToApprove: {
    title: "Memo รออนุมัติ",
    icon: FileText,
    list: "/memos?status=WAITING_APPROVAL",
    item: (id) => `/memos/${id}`,
  },
  sickVisitsToApprove: {
    title: "เยี่ยมไข้รออนุมัติ",
    icon: HeartPulse,
    list: "/sick-visits?status=WAITING_APPROVAL",
    item: (id) => `/sick-visits?view=${id}`,
  },
  sickVisitsToReceive: {
    title: "เยี่ยมไข้รอรับของ",
    icon: HeartPulse,
    list: "/sick-visits?status=WAITING_RECEIPT",
    item: (id) => `/sick-visits?view=${id}`,
  },
  funeralClaimsToSettle: {
    title: "ฌาปนกิจรอสรุปเงิน",
    icon: Flower2,
    list: "/funeral-claims?status=WAITING_SETTLEMENT",
    item: (id) => `/funeral-claims/${id}`,
  },
  newHireIssuesToReceive: {
    title: "พนักงานใหม่รอรับของ",
    icon: Gift,
    list: "/new-hire-issues?status=WAITING_RECEIPT",
    item: (id) => `/new-hire-issues/${id}`,
  },
};

export default function PendingList({
  pending,
}: {
  pending: DashboardData["pending"];
}) {
  const waiting = (
    Object.entries(pending) as [keyof typeof groups, PendingGroup][]
  ).filter(([, group]) => group.total > 0);

  if (waiting.length === 0) {
    return (
      <EmptyState icon={CircleCheckBig} message="ไม่มีงานค้าง ทำครบทุกรายการแล้ว" />
    );
  }
  return (
    // วางเป็นคอลัมน์ การ์ดที่สั้นยาวไม่เท่ากันจึงไม่เหลือช่องว่าง
    <div className="gap-4 md:columns-2 3xl:columns-3">
      {waiting.map(([key, group]) => {
        const { title, icon: Icon, list, item } = groups[key];
        return (
          <section
            key={key}
            className="mb-4 break-inside-avoid overflow-hidden rounded-card border border-linen bg-surface"
          >
            <Link
              to={list}
              className="group flex min-h-14 items-center gap-3 border-b border-linen px-4 py-2 transition-colors duration-150 hover:bg-wool focus-visible:-outline-offset-2 max-sm:gap-2 max-sm:px-3"
            >
              <Icon
                size={20}
                aria-hidden
                className="shrink-0 text-brass-dark"
              />
              <h3 className="flex-1">{title}</h3>
              <span className="min-w-7 rounded-full bg-warning-tint px-2 text-center font-semibold text-warning tabular-nums">
                {formatNumber(group.total)}
              </span>
              <span className="inline-flex items-center text-sm text-muted group-hover:text-navy">
                <span className="max-[400px]:sr-only">ดูทั้งหมด</span>{" "}
                <ChevronRight size={16} aria-hidden />
              </span>
            </Link>
            <ul className="py-1">
              {group.items.map((entry) => (
                <li key={entry.id}>
                  <Link
                    to={item(entry.id)}
                    className="flex min-h-11 items-center justify-between gap-4 px-4 py-2 transition-colors duration-150 hover:bg-wool focus-visible:-outline-offset-2 max-sm:px-3"
                  >
                    <span className="line-clamp-2 min-w-0">{entry.title}</span>
                    <span className="shrink-0 text-sm text-muted tabular-nums">
                      {formatDate(entry.date)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
