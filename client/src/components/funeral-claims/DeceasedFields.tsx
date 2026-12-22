import {
  Controller,
  type UseFormReturn,
  useFormState,
  useWatch,
} from "react-hook-form";
import DateInput from "@/components/common/DateInput";
import EmployeeSelect from "@/components/common/EmployeeSelect";
import FormField from "@/components/common/FormField";
import Select from "@/components/common/Select";
import { useRelationships } from "@/hooks/useFuneralClaims";
import { required } from "@/utils/form";
import { SELF } from "@/types/funeral-claims";
import type { ClaimFormValues } from "./claim-form";

/** ข้อมูลการแจ้งและผู้เสียชีวิต ช่องเปลี่ยนตามความสัมพันธ์ */
export default function DeceasedFields({
  form,
}: {
  form: UseFormReturn<ClaimFormValues>;
}) {
  const { register, control, getValues, setValue } = form;
  // อ่านผ่าน hook เพราะ form เป็น object เดิมเสมอ component นี้จึงไม่ render ใหม่เมื่อเกิด error
  const { errors } = useFormState({ control });
  const { data: relationships = [] } = useRelationships();
  const relationshipCode = useWatch({ control, name: "relationshipCode" });
  const isSelf = relationshipCode === SELF;

  /** พนักงานเสียชีวิตเอง ผู้เสียชีวิตคือพนักงานคนนั้น */
  const fillDeceased = () => {
    const { employee, relationshipCode: code } = getValues();
    if (code === SELF && employee) {
      setValue("deceasedName", employee.name, { shouldValidate: true });
    }
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Controller
        control={control}
        name="notifiedDate"
        rules={required("วันที่ได้รับแจ้ง")}
        render={({ field, fieldState }) => (
          <FormField
            label="วันที่ได้รับแจ้ง"
            error={fieldState.error?.message}
            hint="ใช้กำหนดปีของลำดับที่"
            required
          >
            <DateInput {...field} />
          </FormField>
        )}
      />
      <FormField
        label="ความสัมพันธ์กับพนักงาน"
        error={errors.relationshipCode?.message}
        required
      >
        <Select
          key={relationships.length}
          placeholder="เลือกความสัมพันธ์"
          options={relationships
            .filter((r) => r.isActive || r.code === relationshipCode)
            .map((r) => ({ value: r.code, label: r.nameTh }))}
          {...register("relationshipCode", {
            required: "กรุณาเลือกความสัมพันธ์",
            onChange: fillDeceased,
          })}
        />
      </FormField>
      <Controller
        control={control}
        name="employee"
        rules={{ required: "กรุณาเลือกพนักงาน" }}
        render={({ field: { value, onChange, onBlur }, fieldState }) => (
          <FormField
            label={isSelf ? "พนักงานที่เสียชีวิต" : "พนักงานเจ้าของสิทธิ"}
            error={fieldState.error?.message}
            required
          >
            <EmployeeSelect
              value={value}
              onChange={(employee) => {
                onChange(employee);
                fillDeceased();
              }}
              onBlur={onBlur}
              includeLeft
            />
          </FormField>
        )}
      />
      {isSelf && (
        <FormField
          label="ชื่อผู้แจ้ง"
          error={errors.informantName?.message}
          required
        >
          <input
            className="control"
            maxLength={200}
            {...register("informantName", required("ชื่อผู้แจ้ง"))}
          />
        </FormField>
      )}
      <FormField
        label="ชื่อผู้เสียชีวิต"
        error={errors.deceasedName?.message}
        required
      >
        <input
          className="control"
          maxLength={200}
          {...register("deceasedName", required("ชื่อผู้เสียชีวิต"))}
        />
      </FormField>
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
