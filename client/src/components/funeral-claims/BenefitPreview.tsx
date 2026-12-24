import { type UseFormReturn, useWatch } from "react-hook-form";
import ErrorMessage from "@/components/common/ErrorMessage";
import { useBenefitEstimate } from "@/hooks/useFuneralClaims";
import { formatDate, formatMonths } from "@/utils/date";
import { formatMoney } from "@/utils/money";
import type { ClaimFormValues } from "./claim-form";

/** อายุงานและยอดเงินที่ระบบคำนวณให้ ไม่มีช่องกรอก */
export default function BenefitPreview({
  form,
}: {
  form: UseFormReturn<ClaimFormValues>;
}) {
  const [employee, relationshipCode, deathDate, serviceUntilDate] = useWatch({
    control: form.control,
    name: ["employee", "relationshipCode", "deathDate", "serviceUntilDate"],
  });
  const missing = [
    !employee && "พนักงาน",
    !relationshipCode && "ความสัมพันธ์",
    !deathDate && "วันที่เสียชีวิต",
    deathDate && !serviceUntilDate && "วันที่นับอายุงาน",
  ].filter(Boolean);
  const { data, error } = useBenefitEstimate(
    employee && missing.length === 0
      ? {
          employeeId: employee.id,
          relationshipCode,
          deathDate,
          serviceUntilDate,
        }
      : null,
  );

  const describeAmount = () => {
    if (!data) return "-";
    return data.suggestedAmount === null
      ? "ไม่มีอัตราที่ตรงกับพนักงานคนนี้ ฝ่ายบุคคลกรอกยอดเองตอนสรุปเงิน"
      : `${formatMoney(data.suggestedAmount)} บาท`;
  };
  const describeService = () => {
    if (!data) return "-";
    return data.serviceMonths === null
      ? "วันที่นับอายุงานอยู่ก่อนวันเริ่มงาน"
      : formatMonths(data.serviceMonths);
  };
  const hasAmount = data?.suggestedAmount != null;

  return (
    <div className="space-y-4" aria-live="polite">
      <div>
        <p className="text-sm text-muted">เงินสวัสดิการตามอัตรา</p>
        <p
          className={`font-semibold text-navy tabular-nums ${hasAmount ? "text-2xl" : ""}`}
        >
          {describeAmount()}
        </p>
      </div>
      <dl className="space-y-2 border-t border-linen pt-4">
        {[
          ["วันเริ่มงาน", data ? formatDate(data.hireDate) : "-"],
          ["อายุงาน", describeService()],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="shrink-0 text-muted">{label}</dt>
            <dd className="text-right font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <ErrorMessage error={error} />
      {missing.length > 0 && (
        <p className="rounded-control bg-brass-tint p-3 text-sm">
          ยังขาด: {missing.join(", ")}
        </p>
      )}
    </div>
  );
}
