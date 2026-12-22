import { Controller, useForm } from "react-hook-form";
import DateInput from "@/components/common/DateInput";
import EmployeeSelect from "@/components/common/EmployeeSelect";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import { useSaveSickVisit } from "@/hooks/useSickVisits";
import { today } from "@/utils/date";
import { moneyRule, required } from "@/utils/form";
import type { EmployeeSummary } from "@/types/common";
import type { SickVisit } from "@/types/sick-visits";

interface FormValues {
  employee: EmployeeSummary | null;
  visitDate: string;
  visitCost: string;
  illnessCause: string;
}

interface Props {
  visit?: SickVisit;
  onClose: () => void;
}

export default function SickVisitFormModal({ visit, onClose }: Props) {
  const save = useSaveSickVisit(visit?.id);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      employee: visit?.employee ?? null,
      visitDate: visit?.visitDate ?? today(),
      visitCost: visit?.visitCost.toString() ?? "",
      illnessCause: visit?.illnessCause ?? "",
    },
  });

  const submit = handleSubmit(({ employee, ...values }) =>
    save.mutate(
      {
        employeeId: employee!.id,
        visitDate: values.visitDate,
        visitCost: Number(values.visitCost),
        illnessCause: values.illnessCause,
      },
      { onSuccess: onClose },
    ),
  );

  return (
    <FormModal
      title={visit ? "แก้ไขรายการเยี่ยมไข้" : "เพิ่มรายการเยี่ยมไข้"}
      dirty={isDirty}
      pending={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={submit}
    >
      <Controller
        control={control}
        name="employee"
        rules={{ required: "กรุณาเลือกพนักงาน" }}
        render={({ field: { value, onChange, onBlur }, fieldState }) => (
          <FormField
            label="พนักงานที่เจ็บป่วย"
            error={fieldState.error?.message}
            hint="แผนกจะบันทึกให้อัตโนมัติ"
            required
          >
            <EmployeeSelect value={value} onChange={onChange} onBlur={onBlur} />
          </FormField>
        )}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="visitDate"
          rules={required("วันที่เยี่ยมไข้")}
          render={({ field, fieldState }) => (
            <FormField
              label="วันที่เยี่ยมไข้"
              error={fieldState.error?.message}
              required
            >
              <DateInput {...field} />
            </FormField>
          )}
        />
        <FormField
          label="ค่าใช้จ่าย (บาท)"
          error={errors.visitCost?.message}
          required
        >
          <input
            type="number"
            min={0}
            step="0.01"
            inputMode="decimal"
            className="control"
            {...register("visitCost", moneyRule)}
          />
        </FormField>
      </div>
      <FormField
        label="สาเหตุการเจ็บป่วย"
        error={errors.illnessCause?.message}
        hint="ข้อมูลสุขภาพ เห็นเฉพาะผู้ดูแลระบบและฝ่ายบุคคล"
        required
      >
        <textarea
          rows={3}
          maxLength={500}
          className="control h-auto py-2"
          {...register("illnessCause", required("สาเหตุการเจ็บป่วย"))}
        />
      </FormField>
    </FormModal>
  );
}
