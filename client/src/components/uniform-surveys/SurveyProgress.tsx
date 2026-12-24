import { formatNumber } from "@/utils/money";

/** จำนวนคนเทียบกับผู้มีสิทธิทั้งหมดของรอบ */
export default function SurveyProgress({
  value,
  total,
}: {
  value: number;
  total: number;
}) {
  const percent = total === 0 ? 0 : Math.min(100, (value / total) * 100);
  return (
    <span className="block w-40 @max-4xl:text-right">
      {formatNumber(value)} จาก {formatNumber(total)} คน
      <span
        aria-hidden
        className="mt-1 block h-1.5 overflow-hidden rounded-full bg-navy/15"
      >
        <span
          className="block h-full rounded-full bg-navy"
          style={{ width: `${percent}%` }}
        />
      </span>
    </span>
  );
}
