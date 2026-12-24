import { Controller, useForm, useWatch } from "react-hook-form";
import DateInput from "@/components/common/DateInput";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import Select from "@/components/common/Select";
import { useSaveEmployee } from "@/hooks/useEmployees";
import { useUnitOptions } from "@/hooks/useOrganization";
import {
  emptyToNull,
  levelRule,
  required,
  toNumberOrNull,
} from "@/utils/form";
import { employeeTypeOptions } from "@/utils/status";
import type { Employee, EmployeeType } from "@/types/employees";

interface FormValues {
  companyId: string;
  employeeCode: string;
  titlePrefix: string;
  firstName: string;
  lastName: string;
  departmentId: string;
  positionId: string;
  level: string;
  employeeType: EmployeeType;
  hireDate: string;
}

interface Props {
  employee?: Employee;
  onClose: () => void;
}

export default function EmployeeFormModal({ employee, onClose }: Props) {
  const save = useSaveEmployee(employee?.id);
  const companies = useUnitOptions("companies", employee?.company.id);
  const departments = useUnitOptions("departments", employee?.department.id);
  const positions = useUnitOptions("positions", employee?.position?.id);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      companyId: employee?.company.id.toString() ?? "",
      employeeCode: employee?.employeeCode ?? "",
      titlePrefix: employee?.titlePrefix ?? "",
      firstName: employee?.firstName ?? "",
      lastName: employee?.lastName ?? "",
      departmentId: employee?.department.id.toString() ?? "",
      positionId: employee?.position?.id.toString() ?? "",
      level: employee?.level?.toString() ?? "",
      employeeType: employee?.employeeType ?? "PERMANENT",
      hireDate: employee?.hireDate ?? "",
    },
  });

  const temporary = useWatch({ control, name: "employeeType" }) === "TEMPORARY";

  const submit = handleSubmit((values) =>
    save.mutate(
      {
        companyId: Number(values.companyId),
        employeeCode: values.employeeCode,
        titlePrefix: emptyToNull(values.titlePrefix),
        firstName: values.firstName,
        lastName: values.lastName,
        departmentId: Number(values.departmentId),
        positionId: toNumberOrNull(values.positionId),
        level: toNumberOrNull(values.level),
        employeeType: values.employeeType,
        hireDate: emptyToNull(values.hireDate),
      },
      { onSuccess: onClose },
    ),
  );

  return (
    <FormModal
      title={employee ? "แก้ไขพนักงาน" : "เพิ่มพนักงาน"}
      size="large"
      dirty={isDirty}
      pending={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={submit}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="บริษัท" error={errors.companyId?.message} required>
          <Select
            // Options load asynchronously; remount so the default value is selected.
            key={companies.length}
            placeholder="เลือกบริษัท"
            options={companies}
            {...register("companyId", { required: "กรุณาเลือกบริษัท" })}
          />
        </FormField>
        <FormField
          label="รหัสพนักงาน"
          error={errors.employeeCode?.message}
          required
        >
          <input
            className="control"
            placeholder="เช่น 6800001"
            maxLength={20}
            {...register("employeeCode", required("รหัสพนักงาน"))}
          />
        </FormField>
        <FormField label="คำนำหน้า">
          <input
            className="control"
            placeholder="เช่น นาย, นาง, นางสาว"
            maxLength={30}
            list="employee-titles"
            {...register("titlePrefix")}
          />
          <datalist id="employee-titles">
            <option value="นาย" />
            <option value="นาง" />
            <option value="นางสาว" />
          </datalist>
        </FormField>
        <span className="max-sm:hidden" />
        <FormField label="ชื่อ" error={errors.firstName?.message} required>
          <input
            className="control"
            maxLength={100}
            {...register("firstName", required("ชื่อ"))}
          />
        </FormField>
        <FormField label="สกุล" error={errors.lastName?.message} required>
          <input
            className="control"
            maxLength={100}
            {...register("lastName", required("สกุล"))}
          />
        </FormField>
        <FormField label="แผนก" error={errors.departmentId?.message} required>
          <Select
            key={departments.length}
            placeholder="เลือกแผนก"
            options={departments}
            {...register("departmentId", { required: "กรุณาเลือกแผนก" })}
          />
        </FormField>
        <FormField label="ตำแหน่ง">
          <Select
            key={positions.length}
            placeholder="ไม่ระบุ"
            options={positions}
            {...register("positionId")}
          />
        </FormField>
        <FormField
          label="ระดับ"
          error={errors.level?.message}
          hint="เลขน้อย = ตำแหน่งสูง ใช้คำนวณเงินฌาปนกิจ"
        >
          <input
            type="number"
            min={1}
            max={99}
            className="control"
            placeholder="เช่น 5"
            {...register("level", levelRule)}
          />
        </FormField>
        <FormField label="ประเภทพนักงาน" required>
          <Select
            options={employeeTypeOptions}
            {...register("employeeType", { deps: "hireDate" })}
          />
        </FormField>
        <Controller
          control={control}
          name="hireDate"
          rules={{
            validate: (value, values) =>
              values.employeeType === "TEMPORARY" ||
              value !== "" ||
              "กรุณากรอกวันเริ่มงาน",
          }}
          render={({ field, fieldState }) => (
            <FormField
              label="วันเริ่มงาน"
              error={fieldState.error?.message}
              hint={
                temporary
                  ? "เว้นว่างได้ แต่จะยังใช้สวัสดิการที่นับอายุงานไม่ได้"
                  : undefined
              }
              required={!temporary}
            >
              <DateInput {...field} />
            </FormField>
          )}
        />
      </div>
      {employee && (
        <p className="text-sm text-muted">
          เอกสารสวัสดิการที่ทำไปแล้วยังแสดงแผนกและตำแหน่งเดิม ณ วันที่ทำรายการ
        </p>
      )}
    </FormModal>
  );
}
