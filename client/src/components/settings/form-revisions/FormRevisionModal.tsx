import { Controller, useForm } from "react-hook-form";
import DateInput from "@/components/common/DateInput";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import Select from "@/components/common/Select";
import { useCreateFormRevision } from "@/hooks/useFormRevisions";
import { required } from "@/utils/form";
import type { FormRevision, FormRevisionInput } from "@/types/form-revisions";

interface Props {
  revisions: FormRevision[];
  onClose: () => void;
}

export default function FormRevisionModal({ revisions, onClose }: Props) {
  const create = useCreateFormRevision();
  // Sorted newest first, so the first match is the latest revision of each form.
  const latest = new Map<string, FormRevision>();
  for (const revision of revisions) {
    if (!latest.has(revision.formCode)) latest.set(revision.formCode, revision);
  }
  const first = [...latest.values()].at(0);
  const nextOf = (revision?: FormRevision) => ({
    revisionNo: (revision?.revisionNo ?? -1) + 1,
    titleTh: revision?.titleTh ?? "",
  });

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormRevisionInput>({
    defaultValues: {
      formCode: first?.formCode ?? "",
      ...nextOf(first),
      effectiveDate: "",
    },
  });

  return (
    <FormModal
      title="เพิ่มครั้งที่แก้ไข"
      dirty={isDirty}
      pending={create.isPending}
      error={create.error}
      onClose={onClose}
      onSubmit={handleSubmit((input) =>
        create.mutate(input, { onSuccess: onClose }),
      )}
    >
      <FormField label="แบบฟอร์ม" required>
        <Select
          options={[...latest.keys()].map((code) => ({
            value: code,
            label: code,
          }))}
          {...register("formCode", {
            onChange: (event: { target: { value: string } }) => {
              const next = nextOf(latest.get(event.target.value));
              setValue("revisionNo", next.revisionNo);
              setValue("titleTh", next.titleTh);
            },
          })}
        />
      </FormField>
      <FormField label="แก้ไขครั้งที่" error={errors.revisionNo?.message} required>
        <input
          type="number"
          min={0}
          max={999}
          className="control"
          {...register("revisionNo", {
            valueAsNumber: true,
            validate: (value) =>
              Number.isInteger(value) || "กรุณากรอกเป็นจำนวนเต็ม",
          })}
        />
      </FormField>
      <FormField label="ชื่อแบบฟอร์ม" error={errors.titleTh?.message} required>
        <input
          className="control"
          maxLength={200}
          {...register("titleTh", required("ชื่อแบบฟอร์ม"))}
        />
      </FormField>
      <Controller
        control={control}
        name="effectiveDate"
        rules={required("วันที่เริ่มใช้")}
        render={({ field, fieldState }) => (
          <FormField
            label="วันที่เริ่มใช้"
            error={fieldState.error?.message}
            hint="หน้าพิมพ์จะใช้ครั้งใหม่ตั้งแต่วันที่นี้เป็นต้นไป"
            required
          >
            <DateInput {...field} />
          </FormField>
        )}
      />
    </FormModal>
  );
}
