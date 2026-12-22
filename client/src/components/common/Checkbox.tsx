import type { ComponentProps } from "react";

interface Props extends Omit<ComponentProps<"input">, "type"> {
  label: string;
}

export default function Checkbox({ label, ...props }: Props) {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-2">
      <input type="checkbox" className="size-5 accent-navy" {...props} />
      {label}
    </label>
  );
}
