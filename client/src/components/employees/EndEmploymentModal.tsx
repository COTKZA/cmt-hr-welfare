import { Controller, useForm } from "react-hook-form";
import DateInput from "@/components/common/DateInput";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import { useSetEndDate } from "@/hooks/useEmployees";
import type { Employee } from "@/types/employees";

interface Props {
  employee: Employee;
  onClose: () => void;
}

export default function EndEmploymentModal({ employee, onClose }: Props) {
  const save = useSetEndDate(employee.id);
  const {
    control,
    handleSubmit,
    formState: { isDirty },
  } = useForm({ defaultValues: { endDate: employee.endDate ?? "" } });

  return (
    <FormModal
      title="บันทึกวันพ้นสภาพ"
      size="small"
      dirty={isDirty}
      pending={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={handleSubmit(({ endDate }) =>
        save.mutate(endDate || null, { onSuccess: onClose }),
      )}
    >
      <p>
        ตั้งแต่วันที่ระบุ {employee.name} จะไม่อยู่ในรายชื่อพนักงานที่ทำงานอยู่
        แต่ประวัติสวัสดิการยังอยู่ครบ
      </p>
      <Controller
        control={control}
        name="endDate"
        rules={{
          validate: (value) =>
            !value ||
            !employee.hireDate ||
            value >= employee.hireDate ||
            "ต้องไม่ก่อนวันเริ่มงาน",
        }}
        render={({ field, fieldState }) => (
          <FormField
            label="วันพ้นสภาพ"
            error={fieldState.error?.message}
            hint="เว้นว่าง = ยังทำงานอยู่"
          >
            <DateInput {...field} />
          </FormField>
        )}
      />
    </FormModal>
  );
}
