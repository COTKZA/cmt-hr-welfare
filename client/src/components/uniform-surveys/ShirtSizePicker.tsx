import { Minus, Plus } from "lucide-react";
import type { WelfareItem } from "@/types/welfare-items";

interface Props {
  items: WelfareItem[];
  /** Quantity by variant ID. */
  value: Record<number, number>;
  max: number;
  onChange: (value: Record<number, number>) => void;
}

/** Tap a size to add one; use the minus button to remove. */
export default function ShirtSizePicker({
  items,
  value,
  max,
  onChange,
}: Props) {
  const total = Object.values(value).reduce((sum, n) => sum + n, 0);
  const change = (variantId: number, by: number) => {
    const { [variantId]: current = 0, ...rest } = value;
    const next = current + by;
    onChange(next > 0 ? { ...rest, [variantId]: next } : rest);
  };

  return (
    <div className="space-y-4">
      <p role="status" className="font-medium">
        เลือกแล้ว {total}/{max} ตัว
      </p>
      {items.map((item) => (
        <fieldset key={item.id}>
          <legend className="mb-1 font-medium">{item.nameTh}</legend>
          <div className="flex flex-wrap gap-2">
            {item.variants
              .filter((variant) => variant.isActive || value[variant.id])
              .map((variant) => {
                const quantity = value[variant.id] ?? 0;
                return (
                  <span
                    key={variant.id}
                    className={`inline-flex rounded-control border ${quantity > 0 ? "border-navy bg-navy text-white" : "border-linen bg-surface"}`}
                  >
                    {quantity > 0 && (
                      <button
                        type="button"
                        onClick={() => change(variant.id, -1)}
                        aria-label={`ลด ${item.nameTh} ไซซ์ ${variant.sizeCode}`}
                        className="inline-flex size-11 items-center justify-center rounded-control hover:bg-navy-dark"
                      >
                        <Minus size={16} aria-hidden />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={total >= max}
                      onClick={() => change(variant.id, 1)}
                      aria-label={`เพิ่ม ${item.nameTh} ไซซ์ ${variant.sizeCode} เลือกแล้ว ${quantity} ตัว`}
                      className={`inline-flex h-11 min-w-14 items-center justify-center gap-1 rounded-control px-3 disabled:cursor-not-allowed ${quantity > 0 ? "hover:not-disabled:bg-navy-dark" : "hover:bg-wool disabled:text-muted"}`}
                    >
                      {variant.sizeCode}
                      {quantity > 0 ? (
                        <strong>× {quantity}</strong>
                      ) : (
                        <Plus size={14} aria-hidden />
                      )}
                    </button>
                  </span>
                );
              })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
