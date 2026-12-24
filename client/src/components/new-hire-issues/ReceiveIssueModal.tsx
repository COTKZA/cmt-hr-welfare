import SignatureModal from "@/components/common/SignatureModal";
import { useReceiveNewHireIssue } from "@/hooks/useNewHireIssues";
import type { NewHireIssue } from "@/types/new-hire-issues";

interface Props {
  issue: NewHireIssue;
  onClose: () => void;
}

export default function ReceiveIssueModal({ issue, onClose }: Props) {
  const receive = useReceiveNewHireIssue(issue.id);
  return (
    <SignatureModal
      title="ลงชื่อรับของ"
      description={`${issue.employee.name} รับเสื้อ ${issue.shirtQuantity} ตัว กระบอกน้ำ ${issue.bottleQuantity} ใบ ลงชื่อแล้วจะแก้ไขรายการไม่ได้อีก`}
      pending={receive.isPending}
      error={receive.error}
      onSubmit={(signature) =>
        receive.mutate(signature, { onSuccess: onClose })
      }
      onClose={onClose}
    />
  );
}
