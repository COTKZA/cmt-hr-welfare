import {
  Controller,
  type UseFormReturn,
  useFormState,
  useWatch,
} from "react-hook-form";
import EmployeeSelect from "@/components/common/EmployeeSelect";
import FormField from "@/components/common/FormField";
import Select from "@/components/common/Select";
import { useRelationships } from "@/hooks/useFuneralClaims";
import { required } from "@/utils/form";
import { SELF } from "@/types/funeral-claims";
import type { ClaimFormValues } from "./claim-form";

/** พนักงาน ความสัมพันธ์ และผู้เสียชีวิต ช่องสุดท้ายเปลี่ยนตามความสัมพันธ์ */
export default function DeceasedFields({
  form,
}: {
  form: UseFormReturn<ClaimFormValues>;
}) {
  const { register, control } = form;
  // อ่านผ่าน hook เพราะ form เป็น object เดิมเสมอ component นี้จึงไม่ render ใหม่เมื่อเกิด error
  const { errors } = useFormState({ control });
  const { data: relationships = [] } = useRelationships();
  const relationshipCode = useWatch({ control, name: "relationshipCode" });
  const isSelf = relationshipCode === SELF;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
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
              onChange={onChange}
              onBlur={onBlur}
              includeLeft
            />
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
          })}
        />
      </FormField>
      {/* key ต่างกัน ไม่ให้สองช่องใช้ input ตัวเดียวกัน ค่าที่กรอกจึงไม่หาย */}
      {isSelf ? (
        <FormField
          key="informantName"
          label="ชื่อผู้แจ้ง"
          className="sm:col-span-2"
          error={errors.informantName?.message}
          required
        >
          <input
            className="control"
            maxLength={200}
            {...register("informantName", required("ชื่อผู้แจ้ง"))}
          />
        </FormField>
      ) : (
        <FormField
          key="deceasedName"
          label="ชื่อผู้เสียชีวิต"
          className="sm:col-span-2"
          error={errors.deceasedName?.message}
          required
        >
          <input
            className="control"
            maxLength={200}
            {...register("deceasedName", required("ชื่อผู้เสียชีวิต"))}
          />
        </FormField>
      )}
    </div>
  );
}
