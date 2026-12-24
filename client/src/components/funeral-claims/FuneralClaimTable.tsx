import { Trash2 } from "lucide-react";
import DataTable from "@/components/common/DataTable";
import IconButton from "@/components/common/IconButton";
import RowLink from "@/components/common/RowLink";
import StatusBadge from "@/components/common/StatusBadge";
import { formatDate } from "@/utils/date";
import { formatMoney } from "@/utils/money";
import { funeralClaimStatus } from "@/utils/status";
import type { FuneralClaim } from "@/types/funeral-claims";

interface Props {
  claims: FuneralClaim[];
  onDelete?: (claim: FuneralClaim) => void;
}

export default function FuneralClaimTable({ claims, onDelete }: Props) {
  return (
    <DataTable
      caption="ทะเบียนฌาปนกิจ"
      rows={claims}
      rowKey={(claim) => claim.id}
      columns={[
        {
          header: "ลำดับที่",
          role: "title",
          cell: (claim) => (
            <RowLink to={`/funeral-claims/${claim.id}`}>
              {claim.seqNo}/{claim.claimYearBe}
            </RowLink>
          ),
        },
        {
          header: "วันที่ได้รับแจ้ง",
          cell: (claim) => formatDate(claim.notifiedDate),
        },
        { header: "พนักงาน", cell: (claim) => claim.employee.name },
        { header: "ผู้เสียชีวิต", cell: (claim) => claim.deceasedName },
        {
          header: "ความสัมพันธ์",
          cell: (claim) => claim.relationship.nameTh,
        },
        {
          header: "เงินสวัสดิการ (บาท)",
          align: "right",
          cell: (claim) => formatMoney(claim.benefitAmount),
        },
        {
          header: "สถานะ",
          cell: (claim) => (
            <StatusBadge status={funeralClaimStatus[claim.status]} />
          ),
        },
        ...(onDelete
          ? [
              {
                header: "จัดการ",
                role: "actions" as const,
                align: "right" as const,
                cell: (claim: FuneralClaim) =>
                  claim.status !== "SETTLED" && (
                    <IconButton
                      icon={Trash2}
                      tone="danger"
                      label={`ลบลำดับที่ ${claim.seqNo}/${claim.claimYearBe}`}
                      onClick={() => onDelete(claim)}
                    />
                  ),
              },
            ]
          : []),
      ]}
    />
  );
}
