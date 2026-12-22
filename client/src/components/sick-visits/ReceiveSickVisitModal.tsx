import SignatureModal from "@/components/common/SignatureModal";
import { useReceiveSickVisit } from "@/hooks/useSickVisits";
import type { SickVisit } from "@/types/sick-visits";

interface Props {
  visit: SickVisit;
  onClose: () => void;
}

export default function ReceiveSickVisitModal({ visit, onClose }: Props) {
  const receive = useReceiveSickVisit(visit.id);
  return (
    <SignatureModal
      title="ลงชื่อรับของเยี่ยมไข้"
      description={`ของเยี่ยมไข้ของ ${visit.employee.name} ผู้รับอาจเป็นพนักงานหรือญาติ`}
      receiverName={visit.employee.name}
      pending={receive.isPending}
      error={receive.error}
      onSubmit={(signature, receivedByName) =>
        receive.mutate({ signature, receivedByName }, { onSuccess: onClose })
      }
      onClose={onClose}
    />
  );
}
