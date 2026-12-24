import type { ComponentProps } from "react";

export interface Option {
  value: string | number;
  label: string;
}

interface Props extends ComponentProps<"select"> {
  options: Option[];
  /** Label of the empty option. Omit to have no empty option. */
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
