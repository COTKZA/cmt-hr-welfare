import { useForm } from "react-hook-form";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import { useSettleFuneralClaim } from "@/hooks/useFuneralClaims";
import { formatMonths } from "@/utils/date";
import { moneyRule } from "@/utils/form";
import { formatMoney } from "@/utils/money";
import { type FuneralClaimDetail, SELF } from "@/types/funeral-claims";

interface Props {
  claim: FuneralClaimDetail;
  onClose: () => void;
}

function describeRate(claim: FuneralClaimDetail) {
  if (claim.relationship.code === SELF) {
    return "กรณีพนักงานเสียชีวิต ให้กรอกยอดตามระเบียบบริษัท";
  }
  return claim.suggestedAmount === null
    ? "ไม่มีอัตราที่ตรงกับความสัมพันธ์และอายุงานนี้ ให้กรอกยอดเอง"
    : `ยอดตามอัตรา ${formatMoney(claim.suggestedAmount)} บาท ตรวจแล้วแก้ได้`;
}

export default function BenefitSummaryModal({ claim, onClose }: Props) {
  const settle = useSettleFuneralClaim(claim.id);
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: { amount: claim.suggestedAmount?.toString() ?? "" },
  });

  return (
    <FormModal
      title="สรุปเงินสวัสดิการ"
      submitLabel="สรุปเงิน"
      size="small"
      dirty={isDirty}
      pending={settle.isPending}
      error={settle.error}
      onClose={onClose}
      onSubmit={handleSubmit(({ amount }) =>
        settle.mutate(Number(amount), { onSuccess: onClose }),
      )}
    >
      <p>
        {claim.employee.name} ความสัมพันธ์: {claim.relationship.nameTh} อายุงาน{" "}
        {formatMonths(claim.serviceMonths)}
      </p>
      <FormField
        label="เงินสวัสดิการที่ได้ (บาท)"
        error={errors.amount?.message}
        hint={describeRate(claim)}
        required
      >
        <input
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          className="control"
          {...register("amount", moneyRule)}
        />
      </FormField>
    </FormModal>
  );
}
