import type { ComponentProps } from "react";
import { formatLongDate } from "@/utils/date";

interface Props extends Omit<
  ComponentProps<"input">,
  "type" | "value" | "onChange"
> {
  value: string | null;
  onChange: (value: string) => void;
}

/** ปฏิทินของ browser แสดงปีตามเครื่อง จึงแสดงวันที่แบบ พ.ศ. กำกับไว้เสมอ */
export default function DateInput({ value, onChange, ...props }: Props) {
  return (
    <span className="block">
      <input
        type="date"
        className="control"
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        {...props}
      />
      {value && (
        <span className="mt-1 block text-sm text-muted">
          {formatLongDate(value)}
        </span>
      )}
    </span>
  );
}
