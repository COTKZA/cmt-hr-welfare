import { Link } from "react-router";
import Card from "@/components/common/Card";
import EmptyState from "@/components/common/EmptyState";
import { formatDate } from "@/utils/date";
import { formatNumber } from "@/utils/money";
import type { DashboardData, PendingGroup } from "@/types/dashboard";

const groups: Record<
  keyof DashboardData["pending"],
  { title: string; list: string; item: (id: number) => string }
> = {
  memosToReview: {
    title: "Memo รอทบทวน",
    list: "/memos?status=WAITING_REVIEW",
    item: (id) => `/memos/${id}`,
  },
  memosToApprove: {
    title: "Memo รออนุมัติ",
    list: "/memos?status=WAITING_APPROVAL",
    item: (id) => `/memos/${id}`,
  },
  sickVisitsToApprove: {
    title: "เยี่ยมไข้รออนุมัติ",
    list: "/sick-visits?status=WAITING_APPROVAL",
    item: (id) => `/sick-visits?view=${id}`,
  },
  sickVisitsToReceive: {
    title: "เยี่ยมไข้รอรับของ",
    list: "/sick-visits?status=WAITING_RECEIPT",
    item: (id) => `/sick-visits?view=${id}`,
  },
  funeralClaimsToSettle: {
    title: "ฌาปนกิจรอสรุปเงิน",
    list: "/funeral-claims?status=WAITING_SETTLEMENT",
    item: (id) => `/funeral-claims/${id}`,
  },
  newHireIssuesToReceive: {
    title: "พนักงานใหม่รอรับของ",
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
    return <EmptyState message="ไม่มีรายการรอดำเนินการ" />;
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {waiting.map(([key, group]) => (
        <Card
          key={key}
          title={`${groups[key].title} (${formatNumber(group.total)})`}
          actions={
            <Link
              to={groups[key].list}
              className="inline-flex min-h-11 items-center text-navy underline underline-offset-4"
            >
              ดูทั้งหมด
            </Link>
          }
        >
          <ul className="divide-y divide-linen">
            {group.items.map((item) => (
              <li key={item.id}>
                <Link
                  to={groups[key].item(item.id)}
                  className="flex min-h-11 items-center justify-between gap-4 py-2 hover:bg-wool"
                >
                  <span className="min-w-0 truncate">{item.title}</span>
                  <span className="shrink-0 text-sm text-muted">
                    {formatDate(item.date)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
