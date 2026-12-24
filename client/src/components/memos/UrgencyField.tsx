import { type UseFormReturn, useFormState, useWatch } from "react-hook-form";
import FormField from "@/components/common/FormField";
import { required } from "@/utils/form";
import { urgencyLabels } from "@/utils/status";
import type { MemoFormValues } from "./memo-form";

export default function UrgencyField({
  form,
}: {
  form: UseFormReturn<MemoFormValues>;
}) {
  const { control } = form;
  const urgency = useWatch({ control, name: "urgency" });
  // `form` keeps a stable identity, so subscribe through the hook to re-render on errors.
  const { errors } = useFormState({ control });
  return (
    <fieldset className="space-y-4">
      <legend className="mb-3 font-semibold">
        ความสำคัญเร่งด่วน <span className="text-danger">*</span>
      </legend>
      <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-2">
        {Object.entries(urgencyLabels).map(([value, label]) => (
          <label key={value} className="choice">
            <input type="radio" value={value} {...form.register("urgency")} />
            {label}
          </label>
        ))}
      </div>
      {urgency === "OTHER" && (
        <FormField
          label="ระบุความเร่งด่วน"
          error={errors.urgencyOther?.message}
          required
        >
          <input
            className="control"
            placeholder="เช่น ภายในสิ้นเดือนนี้"
            maxLength={200}
            {...form.register("urgencyOther", {
              ...required("ความเร่งด่วน"),
              shouldUnregister: true,
            })}
          />
        </FormField>
      )}
    </fieldset>
  );
}
