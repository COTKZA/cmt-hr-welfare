import { useForm } from "react-hook-form";
import Checkbox from "@/components/common/Checkbox";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import { useSaveVariants } from "@/hooks/useWelfareItems";
import type { WelfareItem } from "@/types/welfare-items";

interface FormValues {
  variants: { price: string; isActive: boolean }[];
}

interface Props {
  item: WelfareItem;
  onClose: () => void;
}

export default function VariantPriceModal({ item, onClose }: Props) {
  const save = useSaveVariants();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, dirtyFields },
  } = useForm<FormValues>({
    defaultValues: {
      variants: item.variants.map((variant) => ({
        price: variant.currentPrice?.toString() ?? "",
        isActive: variant.isActive,
      })),
    },
  });

  const submit = handleSubmit(({ variants }) => {
    const changed = item.variants.flatMap(({ id }, index) =>
      dirtyFields.variants?.[index]
        ? {
            id,
            currentPrice:
              variants[index].price === ""
                ? null
                : Number(variants[index].price),
            isActive: variants[index].isActive,
          }
        : [],
    );
    save.mutate(changed, { onSuccess: onClose });
  });

  return (
    <FormModal
      title={`ราคา ${item.nameTh}`}
      dirty={isDirty}
      pending={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={submit}
    >
      <p className="text-muted">
        ราคาใหม่ใช้กับรายการเบิกใหม่เท่านั้น เอกสารเดิมยังเป็นราคาเดิม
        ไซซ์ที่ไม่มีราคาจะเบิกในแบบฟอร์มพนักงานใหม่ไม่ได้
      </p>
      {item.variants.map((variant, index) => (
        <div key={variant.id} className="flex items-end gap-4">
          <FormField
            className="flex-1"
            label={`ไซซ์ ${variant.sizeCode} (บาท)`}
            error={errors.variants?.[index]?.price?.message}
          >
            <input
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              className="control text-right tabular-nums"
              placeholder="ยังไม่กำหนด"
              {...register(`variants.${index}.price`, {
                min: { value: 0, message: "ต้องไม่น้อยกว่า 0" },
              })}
            />
          </FormField>
          <Checkbox label="ใช้งาน" {...register(`variants.${index}.isActive`)} />
        </div>
      ))}
    </FormModal>
  );
}
