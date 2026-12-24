import DescriptionList from "@/components/common/DescriptionList";
import { formatDate, formatMonths } from "@/utils/date";
import { formatMoney } from "@/utils/money";
import { type FuneralClaimDetail, SELF } from "@/types/funeral-claims";

export default function FuneralClaimInfo({
  claim,
}: {
  claim: FuneralClaimDetail;
}) {
  const isSelf = claim.relationship.code === SELF;
  return (
    <DescriptionList
      items={[
        { label: "วันที่ได้รับแจ้ง", value: formatDate(claim.notifiedDate) },
        {
          label: isSelf ? "พนักงานที่เสียชีวิต" : "พนักงานเจ้าของสิทธิ",
          value: `${claim.employee.name} (${claim.employee.code})`,
        },
        ...(isSelf ? [{ label: "ชื่อผู้แจ้ง", value: claim.informantName }] : []),
        { label: "ผู้เสียชีวิต", value: claim.deceasedName },
        { label: "ความสัมพันธ์", value: claim.relationship.nameTh },
        { label: "วันที่เสียชีวิต", value: formatDate(claim.deathDate) },
        { label: "กำหนดฌาปนกิจศพ", value: formatDate(claim.cremationDate) },
        { label: "วันเริ่มงาน", value: formatDate(claim.hireDate) },
        {
          label: "อายุงาน",
          value: `${formatMonths(claim.serviceMonths)} (นับถึง ${formatDate(claim.serviceUntilDate)})`,
        },
        {
          label: "เงินสวัสดิการที่ได้",
          value:
            claim.benefitAmount === null
              ? "ยังไม่สรุป"
              : `${formatMoney(claim.benefitAmount)} บาท`,
        },
      ]}
    />
  );
}
