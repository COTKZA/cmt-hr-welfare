import type { ReactNode } from "react";

interface Props {
  items: { label: string; value: ReactNode }[];
}

export default function DescriptionList({ items }: Props) {
  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="text-sm text-muted">{item.label}</dt>
          <dd className="font-medium break-words whitespace-pre-line tabular-nums">
            {item.value || "-"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
