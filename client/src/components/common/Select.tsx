import type { ComponentProps } from "react";

export interface Option {
  value: string | number;
  label: string;
}

interface Props extends ComponentProps<"select"> {
  options: Option[];
  /** ข้อความของตัวเลือกว่าง ไม่ส่งมา = ไม่มีตัวเลือกว่าง */
  placeholder?: string;
}

export default function Select({
  options,
  placeholder,
  className = "",
  ...props
}: Props) {
  return (
    <select className={`control ${className}`} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
