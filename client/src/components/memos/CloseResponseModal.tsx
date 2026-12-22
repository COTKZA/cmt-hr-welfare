import { useForm } from "react-hook-form";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import Select from "@/components/common/Select";
import { useMe } from "@/hooks/useAuth";
import { useCloseMemoResponse } from "@/hooks/useMemos";
import { useUnitOptions } from "@/hooks/useOrganization";
import type { MemoResponse } from "@/types/memos";

interface Props {
  memoId: number;
  response: MemoResponse;
  onClose: () => void;
}

export default function CloseResponseModal({
  memoId,
  response,
  onClose,
}: Props) {
  const close = useCloseMemoResponse(memoId, response.id);
  const { data: user } = useMe();
  const positions = useUnitOptions("positions");
  const { register, handleSubmit } = useForm({
    defaultValues: { positionId: "" },
  });

  return (
    <FormModal
      title="ปิดเรื่อง"
      submitLabel="อนุมัติปิด"
      size="small"
      dirty={false}
      pending={close.isPending}
      error={close.error}
      onClose={onClose}
      onSubmit={handleSubmit(({ positionId }) =>
        close.mutate(positionId ? Number(positionId) : null, {
          onSuccess: onClose,
        }),
      )}
    >
      <p>
        ลงชื่อโดย {user?.fullName} ปิดแล้วจะแก้ไขการตอบกลับของ{" "}
        {response.handledBy.name} ไม่ได้อีก
      </p>
      <FormField label="ตำแหน่งของผู้อนุมัติปิด">
        <Select
          placeholder="ไม่ระบุ"
          options={positions}
          {...register("positionId")}
        />
      </FormField>
    </FormModal>
  );
}
