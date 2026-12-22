import { formatMoney, formatNumber } from "@/utils/money";
import type { DashboardData } from "@/types/dashboard";

export default function SummaryCards({
  summary,
}: {
  summary: DashboardData["summary"];
}) {
  const cards = [
    {
      label: "พนักงานที่ทำงานอยู่",
      value: `${formatNumber(summary.activeEmployees)} คน`,
    },
    {
      label: "ฌาปนกิจ",
      value: `${formatNumber(summary.funeralCount)} รายการ`,
      detail: `สรุปแล้ว ${formatMoney(summary.funeralAmount)} บาท`,
    },
    {
      label: "เยี่ยมไข้",
      value: `${formatNumber(summary.sickVisitCount)} ครั้ง`,
      detail: `ค่าใช้จ่าย ${formatMoney(summary.sickVisitAmount)} บาท`,
    },
    {
      label: "เบิกของพนักงานใหม่",
      value: `${formatNumber(summary.newHireCount)} คน`,
    },
  ];
  if (summary.latestSurvey) {
    cards.push({
      label: `ตอบแบบสำรวจเสื้อฟอร์ม ปี ${summary.latestSurvey.yearBe}`,
      value: `${formatNumber(summary.latestSurvey.respondedCount)} คน`,
    });
  }

  return (
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-card border border-linen bg-surface px-6 py-4"
        >
          <dt className="text-muted">{card.label}</dt>
          <dd>
            <span className="block text-[22px] font-semibold tabular-nums">
              {card.value}
            </span>
            {card.detail && (
              <span className="block text-sm text-muted tabular-nums">
                {card.detail}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
