import { useForm } from "react-hook-form";
import Checkbox from "@/components/common/Checkbox";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import Select from "@/components/common/Select";
import { useSaveWelfareItem } from "@/hooks/useWelfareItems";
import { codeRule, required } from "@/utils/form";
import type { WelfareItem, WelfareItemInput } from "@/types/welfare-items";

interface Props {
  item?: WelfareItem;
  onClose: () => void;
}

export default function ItemFormModal({ item, onClose }: Props) {
  const save = useSaveWelfareItem(item?.id);
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<WelfareItemInput>({
    defaultValues: {
      code: item?.code ?? "",
      nameTh: item?.nameTh ?? "",
      category: item?.category ?? "SHIRT",
      sortOrder: item?.sortOrder ?? 0,
      isActive: item?.isActive ?? true,
    },
  });

  return (
    <FormModal
      title={item ? "แก้ไขสิ่งของ" : "เพิ่มสิ่งของ"}
      dirty={isDirty}
      pending={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={handleSubmit((input) =>
        save.mutate(input, { onSuccess: onClose }),
      )}
    >
      {!item && (
        <>
          <FormField label="รหัส" error={errors.code?.message} required>
            <input
              className="control uppercase"
              placeholder="เช่น POLO_M"
              maxLength={20}
              {...register("code", codeRule)}
            />
          </FormField>
          <FormField
            label="ประเภท"
            hint="เสื้อมีไซซ์ S ถึง 3XL กระบอกน้ำไม่มีไซซ์ บันทึกแล้วเปลี่ยนไม่ได้"
            required
          >
            <Select
              options={[
                { value: "SHIRT", label: "เสื้อ" },
                { value: "BOTTLE", label: "กระบอกน้ำ" },
              ]}
              {...register("category")}
            />
          </FormField>
        </>
      )}
      <FormField label="ชื่อ" error={errors.nameTh?.message} required>
        <input
          className="control"
          placeholder="เช่น โปโล (ช)"
          maxLength={100}
          {...register("nameTh", required("ชื่อ"))}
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
      <Checkbox label="ใช้งานอยู่" {...register("isActive")} />
    </FormModal>
  );
}
