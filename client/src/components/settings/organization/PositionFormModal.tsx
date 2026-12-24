import { useForm } from "react-hook-form";
import Checkbox from "@/components/common/Checkbox";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import { useSaveUnit } from "@/hooks/useOrganization";
import { emptyToNull, required } from "@/utils/form";
import type { UnitFormProps } from "./UnitFormModal";

interface FormValues {
  nameTh: string;
  nameEn: string;
  isActive: boolean;
}

/** Positions have an English name instead of a code, so UnitFormModal does not apply. */
export default function PositionFormModal({ unit, onClose }: UnitFormProps) {
  const save = useSaveUnit("positions", unit?.id);
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      nameTh: unit?.nameTh ?? "",
      nameEn: unit?.nameEn ?? "",
      isActive: unit?.isActive ?? true,
    },
  });

  return (
    <FormModal
      title={`${unit ? "แก้ไข" : "เพิ่ม"}ตำแหน่ง`}
      dirty={isDirty}
      pending={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={handleSubmit((values) =>
        save.mutate(
          { ...values, nameEn: emptyToNull(values.nameEn) },
          { onSuccess: onClose },
        ),
      )}
    >
      <FormField
        label="ชื่อตำแหน่ง (ไทย)"
        error={errors.nameTh?.message}
        required
      >
        <input
          className="control"
          placeholder="เช่น เจ้าหน้าที่การตลาด"
          maxLength={150}
          {...register("nameTh", required("ชื่อตำแหน่ง"))}
        />
      </FormField>
      <FormField label="ชื่อตำแหน่ง (อังกฤษ)">
        <input
          className="control"
          placeholder="เช่น Marketing Officer"
          maxLength={150}
          {...register("nameEn")}
        />
      </FormField>
      <Checkbox label="ใช้งานอยู่" {...register("isActive")} />
    </FormModal>
  );
}
