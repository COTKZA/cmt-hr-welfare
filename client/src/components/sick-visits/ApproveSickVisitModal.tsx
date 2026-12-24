import { Controller, useForm } from "react-hook-form";
import DateInput from "@/components/common/DateInput";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import { useMe } from "@/hooks/useAuth";
import { useApproveSickVisit } from "@/hooks/useSickVisits";
import { today } from "@/utils/date";
import { required } from "@/utils/form";
import { formatMoney } from "@/utils/money";
import type { SickVisit } from "@/types/sick-visits";

interface Props {
  visit: SickVisit;
  onClose: () => void;
}

export default function ApproveSickVisitModal({ visit, onClose }: Props) {
  const approve = useApproveSickVisit(visit.id);
  const { data: user } = useMe();
  const { control, handleSubmit } = useForm({
    defaultValues: { approvedDate: today() },
  });

  return (
    <FormModal
      title="อนุมัติการเยี่ยมไข้"
      submitLabel="อนุมัติ"
      size="small"
      dirty={false}
      pending={approve.isPending}
      error={approve.error}
      onClose={onClose}
      onSubmit={handleSubmit(({ approvedDate }) =>
        approve.mutate(approvedDate, { onSuccess: onClose }),
      )}
    >
      <p>
        {visit.employee.name} ค่าใช้จ่าย {formatMoney(visit.visitCost)} บาท
      </p>
      <p>ลงชื่อโดย {user?.fullName} อนุมัติแล้วจะแก้ไขหรือลบไม่ได้อีก</p>
      <Controller
        control={control}
        name="approvedDate"
        rules={required("วันที่อนุมัติ")}
        render={({ field, fieldState }) => (
          <FormField label="วันที่อนุมัติ" error={fieldState.error?.message} required>
            <DateInput {...field} />
          </FormField>
        )}
      />
    </FormModal>
  );
}
