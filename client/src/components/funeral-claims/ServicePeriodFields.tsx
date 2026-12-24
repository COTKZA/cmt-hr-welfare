import { Controller, type UseFormReturn, useWatch } from "react-hook-form";
import DateInput from "@/components/common/DateInput";
import DescriptionList from "@/components/common/DescriptionList";
import ErrorMessage from "@/components/common/ErrorMessage";
import FormField from "@/components/common/FormField";
import { useBenefitEstimate } from "@/hooks/useFuneralClaims";
import { formatDate, formatMonths } from "@/utils/date";
import { required } from "@/utils/form";
import { formatMoney } from "@/utils/money";
import { SELF } from "@/types/funeral-claims";
import type { ClaimFormValues } from "./claim-form";

/** อายุงานและยอดเงินที่ระบบเสนอ เปลี่ยนตามที่กรอก */
export default function ServicePeriodFields({
  form,
}: {
  form: UseFormReturn<ClaimFormValues>;
}) {
  const { control } = form;
  const [employee, relationshipCode, deathDate, serviceUntilDate] = useWatch({
    control,
    name: ["employee", "relationshipCode", "deathDate", "serviceUntilDate"],
  });
  const complete =
    employee && relationshipCode && deathDate && serviceUntilDate;
  const { data, error } = useBenefitEstimate(
    complete
      ? {
          employeeId: employee.id,
          relationshipCode,
          deathDate,
          serviceUntilDate,
        }
      : null,
  );

  const describeAmount = () => {
    if (relationshipCode === SELF) return "ฝ่ายบุคคลกรอกยอดเองตอนสรุปเงิน";
    return data?.suggestedAmount == null
      ? "ไม่มีอัตราที่ตรงกับความสัมพันธ์และอายุงานนี้"
      : `${formatMoney(data.suggestedAmount)} บาท`;
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="serviceUntilDate"
          rules={required("วันที่นับอายุงาน")}
          render={({ field, fieldState }) => (
            <FormField
              label="นับอายุงานถึงวันที่"
              error={fieldState.error?.message}
              required
            >
              <DateInput {...field} />
            </FormField>
          )}
        />
      </div>
      <ErrorMessage error={error} />
      {complete && data ? (
        <div className="rounded-control bg-brass-tint p-4">
          <DescriptionList
            items={[
              { label: "วันเริ่มงาน", value: formatDate(data.hireDate) },
              {
                label: "อายุงาน",
                value:
                  data.serviceMonths === null
                    ? "วันที่นับอายุงานอยู่ก่อนวันเริ่มงาน"
                    : formatMonths(data.serviceMonths),
              },
              { label: "เงินสวัสดิการตามอัตรา", value: describeAmount() },
            ]}
          />
        </div>
      ) : (
        !error && (
          <p className="text-muted">
            เลือกพนักงาน ความสัมพันธ์ และวันที่ให้ครบ เพื่อดูอายุงานและยอดเงิน
          </p>
        )
      )}
    </div>
  );
}
