import SignatureModal from "@/components/common/SignatureModal";
import { useReceiveUniform } from "@/hooks/useUniformSurveys";
import type { EligibleEmployee } from "@/types/uniform-surveys";

interface Props {
  surveyId: number;
  row: EligibleEmployee;
  onClose: () => void;
}

export default function ReceiveUniformModal({ surveyId, row, onClose }: Props) {
  const receive = useReceiveUniform(surveyId, row.employee.id);
  const total = row.response?.items.reduce((sum, i) => sum + i.quantity, 0);
  return (
    <SignatureModal
      title="ลงชื่อรับเสื้อฟอร์ม"
      description={`${row.employee.name} รับเสื้อ ${total} ตัว ลงชื่อแล้วจะแก้ไขคำตอบไม่ได้อีก`}
      pending={receive.isPending}
      error={receive.error}
      onSubmit={(signature) =>
        receive.mutate(signature, { onSuccess: onClose })
      }
      onClose={onClose}
    />
  );
}
