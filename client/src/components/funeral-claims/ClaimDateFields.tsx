import { Controller, type UseFormReturn } from "react-hook-form";
import DateInput from "@/components/common/DateInput";
import FormField from "@/components/common/FormField";
import { required } from "@/utils/form";
import type { ClaimFormValues } from "./claim-form";

/** วันที่ทั้งหมดของรายการ */
export default function ClaimDateFields({
  form,
}: {
  form: UseFormReturn<ClaimFormValues>;
}) {
  const { control, getValues, setValue } = form;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Controller
        control={control}
        name="deathDate"
        rules={{
          required: "กรุณากรอกวันที่เสียชีวิต",
          validate: (value, values) =>
            value <= values.notifiedDate || "ต้องไม่หลังวันที่ได้รับแจ้ง",
        }}
        render={({ field: { onChange, ...field }, fieldState }) => (
          <FormField
            label="วันที่เสียชีวิต"
            error={fieldState.error?.message}
            required
          >
            <DateInput
              {...field}
              onChange={(value) => {
                // ปกตินับอายุงานถึงวันที่เสียชีวิต จึงตามให้ถ้ายังไม่ได้แก้เอง
                const { serviceUntilDate, deathDate } = getValues();
                if (!serviceUntilDate || serviceUntilDate === deathDate) {
                  setValue("serviceUntilDate", value);
                }
                onChange(value);
              }}
            />
          </FormField>
        )}
      />
      <Controller
        control={control}
        name="serviceUntilDate"
        rules={required("วันที่นับอายุงาน")}
        render={({ field, fieldState }) => (
          <FormField
            label="นับอายุงานถึงวันที่"
            error={fieldState.error?.message}
            hint="ตามวันที่เสียชีวิตให้อัตโนมัติ แก้ได้"
            required
          >
            <DateInput {...field} />
          </FormField>
        )}
      />
      <Controller
        control={control}
        name="notifiedDate"
        rules={required("วันที่ได้รับแจ้ง")}
        render={({ field, fieldState }) => (
          <FormField
            label="วันที่ได้รับแจ้ง"
            error={fieldState.error?.message}
            hint="ปีของวันนี้ใช้ออกเลขลำดับ"
            required
          >
            <DateInput {...field} />
          </FormField>
        )}
      />
      <Controller
        control={control}
        name="cremationDate"
        rules={{
          validate: (value, values) =>
            !value || value >= values.deathDate || "ต้องไม่ก่อนวันที่เสียชีวิต",
        }}
        render={({ field, fieldState }) => (
          <FormField
            label="กำหนดฌาปนกิจศพ"
            error={fieldState.error?.message}
            hint="เว้นว่างได้ถ้ายังไม่ทราบ"
          >
            <DateInput {...field} />
          </FormField>
        )}
      />
    </div>
  );
}
