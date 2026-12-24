import { useForm } from "react-hook-form";
import Checkbox from "@/components/common/Checkbox";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import { useSaveUnit } from "@/hooks/useOrganization";
import { codeRule, required } from "@/utils/form";
import type {
  OrganizationUnit,
  UnitInput,
  UnitKind,
} from "@/types/organization";

export interface UnitFormProps {
  unit?: OrganizationUnit;
  onClose: () => void;
}

interface Props extends UnitFormProps {
  kind: UnitKind;
  /** Display name of the unit type, e.g. "แผนก". */
  noun: string;
  codeExample: string;
  codeLength: number;
  nameLength: number;
  codeHint?: string;
}

/** Shared by CompanyFormModal and DepartmentFormModal. */
export default function UnitFormModal({
  unit,
  kind,
  noun,
  codeExample,
  codeLength,
  nameLength,
  codeHint,
  onClose,
}: Props) {
  const save = useSaveUnit(kind, unit?.id);
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<UnitInput>({
    defaultValues: {
      code: unit?.code ?? "",
      nameTh: unit?.nameTh ?? "",
      isActive: unit?.isActive ?? true,
    },
  });

  return (
    <FormModal
      title={`${unit ? "แก้ไข" : "เพิ่ม"}${noun}`}
      dirty={isDirty}
      pending={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={handleSubmit((input) =>
        save.mutate(input, { onSuccess: onClose }),
      )}
    >
      <FormField
        label={`รหัส${noun}`}
        error={errors.code?.message}
        hint={codeHint}
        required
      >
        <input
          className="control uppercase"
          placeholder={`เช่น ${codeExample}`}
          maxLength={codeLength}
          {...register("code", codeRule)}
        />
      </FormField>
      <FormField label={`ชื่อ${noun}`} error={errors.nameTh?.message} required>
        <input
          className="control"
          maxLength={nameLength}
          {...register("nameTh", required(`ชื่อ${noun}`))}
        />
      </FormField>
      <Checkbox label="ใช้งานอยู่" {...register("isActive")} />
    </FormModal>
  );
}
