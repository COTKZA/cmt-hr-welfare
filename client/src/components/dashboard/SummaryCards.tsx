import { ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { formatMoney, formatNumber } from "@/utils/money";
import type { DashboardData } from "@/types/dashboard";

interface SummaryRow {
  to: string;
  label: string;
  value: number;
  unit: string;
  detail?: string;
}

/** ตัวเลขของปี กดแล้วไปหน้าของงานนั้น */
export default function SummaryCards({
  summary,
}: {
  summary: DashboardData["summary"];
}) {
  const { yearBe, latestSurvey } = summary;
  const rows: SummaryRow[] = [
    {
      to: "/employees",
      label: "พนักงานที่ทำงานอยู่",
      value: summary.activeEmployees,
      unit: "คน",
    },
    {
      to: `/funeral-claims?yearBe=${yearBe}`,
      label: "ฌาปนกิจ",
      value: summary.funeralCount,
      unit: "รายการ",
      detail: `สรุปแล้ว ${formatMoney(summary.funeralAmount)} บาท`,
    },
    {
      to: "/sick-visits",
      label: "เยี่ยมไข้",
      value: summary.sickVisitCount,
      unit: "ครั้ง",
      detail: `ค่าใช้จ่าย ${formatMoney(summary.sickVisitAmount)} บาท`,
    },
    {
      to: "/new-hire-issues",
      label: "เบิกของพนักงานใหม่",
      value: summary.newHireCount,
      unit: "คน",
    },
  ];
  if (latestSurvey) {
    rows.push({
      to: `/uniform-surveys/${latestSurvey.id}`,
      label: `ตอบสำรวจเสื้อฟอร์ม ปี ${latestSurvey.yearBe}`,
      value: latestSurvey.respondedCount,
      unit: "คน",
    });
  }

  return (
    <ul className="divide-y divide-linen overflow-hidden rounded-card border border-linen bg-surface">
      {rows.map((row) => (
        <li key={row.to}>
          <Link
            to={row.to}
            className="flex items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-wool focus-visible:-outline-offset-2"
          >
            <span className="flex-1">
              <span className="block text-muted">{row.label}</span>
              <span className="block text-navy">
                <span className="text-2xl font-semibold">
                  {formatNumber(row.value)}
                </span>{" "}
                {row.unit}
              </span>
              {row.detail && (
                <span className="block text-sm text-muted tabular-nums">
                  {row.detail}
                </span>
              )}
            </span>
            <ChevronRight size={18} aria-hidden className="text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
