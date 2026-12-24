import { Controller, useForm } from "react-hook-form";
import DateInput from "@/components/common/DateInput";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import Select from "@/components/common/Select";
import { useSaveFuneralRate } from "@/hooks/useFuneralClaims";
import { useUnitOptions } from "@/hooks/useOrganization";
import {
  levelRule,
  moneyRule,
  required,
  toNumberOrNull,
} from "@/utils/form";
import type { FuneralRate, Relationship } from "@/types/funeral-claims";

interface FormValues {
  relationshipCode: string;
  companyId: string;
  minLevel: string;
  maxLevel: string;
  minServiceMonths: number;
  maxServiceMonths: string;
  amount: string;
  effectiveFrom: string;
  effectiveTo: string;
}

interface Props {
  rate?: FuneralRate;
  relationships: Relationship[];
  onClose: () => void;
}

export default function RateFormModal({ rate, relationships, onClose }: Props) {
  const save = useSaveFuneralRate(rate?.id);
  const companies = useUnitOptions("companies", rate?.company?.id);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      relationshipCode: rate?.relationship.code ?? "",
      companyId: rate?.company?.id.toString() ?? "",
      minLevel: rate?.minLevel?.toString() ?? "",
      maxLevel: rate?.maxLevel?.toString() ?? "",
      minServiceMonths: rate?.minServiceMonths ?? 0,
      maxServiceMonths: rate?.maxServiceMonths?.toString() ?? "",
      amount: rate?.amount.toString() ?? "",
      effectiveFrom: rate?.effectiveFrom ?? "",
      effectiveTo: rate?.effectiveTo ?? "",
    },
  });

  const submit = handleSubmit((values) =>
    save.mutate(
      {
        relationshipCode: values.relationshipCode,
        companyId: toNumberOrNull(values.companyId),
        minLevel: toNumberOrNull(values.minLevel),
        maxLevel: toNumberOrNull(values.maxLevel),
        minServiceMonths: values.minServiceMonths,
        maxServiceMonths: toNumberOrNull(values.maxServiceMonths),
        amount: Number(values.amount),
        effectiveFrom: values.effectiveFrom,
        effectiveTo: values.effectiveTo || null,
      },
      { onSuccess: onClose },
    ),
  );

  return (
    <FormModal
      title={rate ? "แก้ไขอัตราเงิน" : "เพิ่มอัตราเงิน"}
      dirty={isDirty}
      pending={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={submit}
    >
      <FormField
        label="ความสัมพันธ์"
        error={errors.relationshipCode?.message}
        required
      >
        <Select
          placeholder="เลือกความสัมพันธ์"
          options={relationships.map((r) => ({
            value: r.code,
            label: r.nameTh,
          }))}
          {...register("relationshipCode", {
            required: "กรุณาเลือกความสัมพันธ์",
          })}
        />
      </FormField>
      <FormField
        label="บริษัท"
        hint="บริษัทที่มีอัตราของตัวเองจะไม่ใช้อัตราทั่วไปของความสัมพันธ์นี้"
      >
        <Select
          key={companies.length}
          placeholder="ทั่วไป (ทุกบริษัท)"
          options={companies}
          {...register("companyId")}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="ระดับตั้งแต่"
          error={errors.minLevel?.message}
          hint="เว้นว่างทั้งคู่ = ทุกระดับ"
        >
          <input
            type="number"
            min={1}
            max={99}
            className="control"
            placeholder="เช่น 4"
            {...register("minLevel", { ...levelRule, deps: "maxLevel" })}
          />
        </FormField>
        <FormField label="ถึงระดับ" error={errors.maxLevel?.message}>
          <input
            type="number"
            min={1}
            max={99}
            className="control"
            placeholder="เช่น 7"
            {...register("maxLevel", {
              validate: {
                level: levelRule.validate,
                range: (value, { minLevel }) => {
                  if ((value === "") !== (minLevel === "")) {
                    return "กรอกให้ครบทั้งสองช่อง หรือเว้นว่างทั้งคู่";
                  }
                  return (
                    Number(value) >= Number(minLevel) ||
                    "ต้องไม่น้อยกว่าระดับเริ่มต้น"
                  );
                },
              },
            })}
          />
        </FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="อายุงานตั้งแต่ (เดือน)"
          error={errors.minServiceMonths?.message}
          required
        >
          <input
            type="number"
            min={0}
            max={1200}
            className="control"
            {...register("minServiceMonths", {
              valueAsNumber: true,
              validate: (value) =>
                (Number.isInteger(value) && value >= 0) ||
                "กรุณากรอกเป็นจำนวนเต็ม",
            })}
          />
        </FormField>
        <FormField
          label="น้อยกว่า (เดือน)"
          error={errors.maxServiceMonths?.message}
          hint="เว้นว่าง = ไม่จำกัด"
        >
          <input
            type="number"
            min={1}
            max={1200}
            className="control"
            placeholder="เช่น 36"
            {...register("maxServiceMonths", {
              validate: (value, form) =>
                value === "" ||
                Number(value) > form.minServiceMonths ||
                "ต้องมากกว่าอายุงานเริ่มต้น",
            })}
          />
        </FormField>
      </div>
      <FormField label="จำนวนเงิน (บาท)" error={errors.amount?.message} required>
        <input
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          className="control"
          {...register("amount", moneyRule)}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="effectiveFrom"
          rules={required("วันที่เริ่มใช้")}
          render={({ field, fieldState }) => (
            <FormField label="เริ่มใช้" error={fieldState.error?.message} required>
              <DateInput {...field} />
            </FormField>
          )}
        />
        <Controller
          control={control}
          name="effectiveTo"
          render={({ field }) => (
            <FormField label="ใช้ถึง" hint="เว้นว่าง = ยังใช้อยู่">
              <DateInput {...field} />
            </FormField>
          )}
        />
      </div>
    </FormModal>
  );
}
