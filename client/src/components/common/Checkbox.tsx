import type { ComponentProps } from "react";

interface Props extends Omit<ComponentProps<"input">, "type"> {
  label: string;
}

export default function Checkbox({ label, ...props }: Props) {
  return (
    <label className="choice">
      <input type="checkbox" {...props} />
      {label}
    </label>
  );
}
