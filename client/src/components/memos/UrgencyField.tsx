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
  // อ่านผ่าน hook เพราะ form เป็น object เดิมเสมอ component นี้จึงไม่ render ใหม่เมื่อเกิด error
  const { errors } = useFormState({ control });
  return (
    <fieldset>
      <legend className="mb-1 font-medium">
        ความสำคัญเร่งด่วน <span className="text-danger">*</span>
      </legend>
      <div className="flex flex-wrap gap-x-6">
        {Object.entries(urgencyLabels).map(([value, label]) => (
          <label
            key={value}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2"
          >
            <input
              type="radio"
              value={value}
              className="size-5 accent-navy"
              {...form.register("urgency")}
            />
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
