import { Link } from "react-router";
import DataTable from "@/components/common/DataTable";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";
import { formatDate } from "@/utils/date";
import { formatMoney } from "@/utils/money";
import type { WelfareHistoryEntry } from "@/types/employees";

const types: Record<
  WelfareHistoryEntry["type"],
  { label: string; to: (id: number) => string }
> = {
  FUNERAL: { label: "ฌาปนกิจ", to: (id) => `/funeral-claims/${id}` },
  SICK_VISIT: { label: "เยี่ยมไข้", to: (id) => `/sick-visits?view=${id}` },
  NEW_HIRE: {
    label: "พนักงานเริ่มงานใหม่",
    to: (id) => `/new-hire-issues/${id}`,
  },
  UNIFORM: { label: "เสื้อฟอร์มประจำปี", to: (id) => `/uniform-surveys/${id}` },
};

export default function WelfareHistory({
  entries,
}: {
  entries: WelfareHistoryEntry[];
}) {
  if (entries.length === 0) {
    return <EmptyState message="ยังไม่เคยได้รับสวัสดิการ" />;
  }
  return (
    <DataTable
      caption="ประวัติสวัสดิการ"
      rows={entries}
      rowKey={(entry) => `${entry.type}-${entry.id}`}
      columns={[
        { header: "วันที่", cell: (entry) => formatDate(entry.date) },
        {
          header: "สวัสดิการ",
          cell: (entry) => (
            <Link
              to={types[entry.type].to(entry.id)}
              className="inline-flex min-h-11 items-center font-medium text-navy underline-offset-4 hover:underline"
            >
              {types[entry.type].label}
            </Link>
          ),
        },
        { header: "รายละเอียด", cell: (entry) => entry.detail },
        {
          header: "จำนวนเงิน (บาท)",
          align: "right",
          cell: (entry) => formatMoney(entry.amount),
        },
        {
          header: "สถานะ",
          cell: (entry) => (
            <StatusBadge
              status={
                entry.completed
                  ? { label: "เสร็จแล้ว", tone: "success" }
                  : { label: "ดำเนินการอยู่", tone: "warning" }
              }
            />
          ),
        },
      ]}
    />
  );
}
