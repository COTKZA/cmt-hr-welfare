import { useForm } from "react-hook-form";
import Checkbox from "@/components/common/Checkbox";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import { useSaveRelationship } from "@/hooks/useFuneralClaims";
import { codeRule, required } from "@/utils/form";
import { type Relationship, SELF } from "@/types/funeral-claims";

interface Props {
  relationship?: Relationship;
  onClose: () => void;
}

export default function RelationshipFormModal({
  relationship,
  onClose,
}: Props) {
  const save = useSaveRelationship(!relationship);
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<Relationship>({
    defaultValues: relationship ?? {
      code: "",
      nameTh: "",
      sortOrder: 99,
      isActive: true,
    },
  });

  return (
    <FormModal
      title={relationship ? "แก้ไขความสัมพันธ์" : "เพิ่มความสัมพันธ์"}
      dirty={isDirty}
      pending={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={handleSubmit((input) =>
        save.mutate(input, { onSuccess: onClose }),
      )}
    >
      {!relationship && (
        <FormField
          label="รหัส"
          error={errors.code?.message}
          hint="บันทึกแล้วเปลี่ยนไม่ได้"
          required
        >
          <input
            className="control uppercase"
            placeholder="เช่น FATHER"
            maxLength={20}
            {...register("code", codeRule)}
          />
        </FormField>
      )}
      <FormField label="ความสัมพันธ์" error={errors.nameTh?.message} required>
        <input
          className="control"
          placeholder="เช่น บิดา"
          maxLength={100}
          {...register("nameTh", required("ความสัมพันธ์"))}
        />
      </FormField>
      <FormField label="ลำดับการแสดง" error={errors.sortOrder?.message} required>
        <input
          type="number"
          min={0}
          max={999}
          className="control"
          {...register("sortOrder", {
            valueAsNumber: true,
            validate: (value) =>
              Number.isInteger(value) || "กรุณากรอกเป็นจำนวนเต็ม",
          })}
        />
      </FormField>
      {relationship?.code !== SELF && (
        <Checkbox label="ใช้งานอยู่" {...register("isActive")} />
      )}
    </FormModal>
  );
}
