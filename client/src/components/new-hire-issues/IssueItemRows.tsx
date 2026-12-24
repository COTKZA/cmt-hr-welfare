import { Plus, Trash2 } from "lucide-react";
import {
  useFieldArray,
  type UseFormReturn,
  useFormState,
  useWatch,
} from "react-hook-form";
import Button from "@/components/common/Button";
import FormField from "@/components/common/FormField";
import IconButton from "@/components/common/IconButton";
import Select from "@/components/common/Select";
import { formatMoney } from "@/utils/money";
import type { WelfareItem } from "@/types/welfare-items";
import { emptyRow, type IssueFormValues } from "./issue-form";

interface Props {
  form: UseFormReturn<IssueFormValues>;
  items: WelfareItem[];
  /** Prices stored on the existing document take precedence over current prices. */
  savedPrices: Map<number, number>;
}

export default function IssueItemRows({ form, items, savedPrices }: Props) {
  const { control, register, getValues, setValue } = form;
  // `form` keeps a stable identity, so subscribe through the hook to re-render on errors.
  const { errors } = useFormState({ control });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const rows = useWatch({ control, name: "items" });

  const itemOf = (itemId: string) =>
    items.find((item) => item.id === Number(itemId));
  const priceOf = (row: IssueFormValues["items"][number]) => {
    const variantId = Number(row.variantId);
    return (
      savedPrices.get(variantId) ??
      itemOf(row.itemId)?.variants.find((v) => v.id === variantId)
        ?.currentPrice ??
      null
    );
  };
  const total = rows.reduce(
    (sum, row) => sum + (priceOf(row) ?? 0) * (row.quantity || 0),
    0,
  );

  return (
    <div className="space-y-4">
      {fields.map((field, index) => {
        const row = rows[index] ?? field;
        const item = itemOf(row.itemId);
        const price = priceOf(row);
        const rowErrors = errors.items?.[index];
        return (
          <div
            key={field.id}
            className="grid grid-cols-2 items-start gap-4 border-b border-linen pb-4 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]"
          >
            <FormField
              className="max-sm:col-span-2"
              label="แบบ"
              error={rowErrors?.itemId?.message}
              required
            >
              <Select
                placeholder="เลือกแบบ"
                options={items
                  .filter((i) => i.isActive || i.id === Number(row.itemId))
                  .map((i) => ({ value: i.id, label: i.nameTh }))}
                {...register(`items.${index}.itemId`, {
                  required: "กรุณาเลือกแบบ",
                  onChange: (event: { target: { value: string } }) => {
                    // Preselect the only variant of items without sizes.
                    const variants = itemOf(event.target.value)?.variants ?? [];
                    setValue(
                      `items.${index}.variantId`,
                      variants.length === 1 ? String(variants[0].id) : "",
                    );
                  },
                })}
              />
            </FormField>
            <FormField
              label="ไซซ์"
              error={rowErrors?.variantId?.message}
              required
            >
              <Select
                // Options depend on the item; remount to stay in sync with the form value.
                key={row.itemId}
                placeholder="เลือกไซซ์"
                disabled={!item}
                options={
                  item?.variants
                    .filter((v) => v.isActive || v.id === Number(row.variantId))
                    .map((v) => ({
                      value: v.id,
                      label: v.sizeCode === "FREE" ? "ไม่มีไซซ์" : v.sizeCode,
                    })) ?? []
                }
                {...register(`items.${index}.variantId`, {
                  validate: {
                    required: (value) => value !== "" || "กรุณาเลือกไซซ์",
                    unique: (value) =>
                      getValues("items").filter((r) => r.variantId === value)
                        .length === 1 || "เลือกซ้ำกับแถวอื่น",
                    priced: (_, values) =>
                      priceOf(values.items[index]) !== null || "ยังไม่กำหนดราคา",
                  },
                })}
              />
            </FormField>
            <FormField
              label="จำนวน"
              error={rowErrors?.quantity?.message}
              required
            >
              <input
                type="number"
                min={1}
                max={999}
                className="control"
                {...register(`items.${index}.quantity`, {
                  valueAsNumber: true,
                  validate: (value) =>
                    (Number.isInteger(value) && value >= 1 && value <= 999) ||
                    "กรอก 1 ถึง 999",
                })}
              />
            </FormField>
            <div>
              <p className="mb-1 font-medium">ราคา (บาท)</p>
              <p className="flex min-h-11 items-center tabular-nums">
                {price === null
                  ? "-"
                  : formatMoney(price * (row.quantity || 0))}
              </p>
            </div>
            <div className="max-sm:self-end max-sm:justify-self-end sm:pt-8">
              {fields.length > 1 && (
                <IconButton
                  icon={Trash2}
                  tone="danger"
                  label={`ลบแถวที่ ${index + 1}`}
                  onClick={() => remove(index)}
                />
              )}
            </div>
          </div>
        );
      })}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="secondary" onClick={() => append(emptyRow)}>
          <Plus size={18} aria-hidden /> เพิ่มแถว
        </Button>
        <p className="text-lg font-semibold tabular-nums">
          ราคารวม {formatMoney(total)} บาท
        </p>
      </div>
    </div>
  );
}
