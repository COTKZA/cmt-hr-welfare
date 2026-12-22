import type { ReactNode } from "react";

interface Props {
  items: { label: string; value: ReactNode }[];
}

export default function DescriptionList({ items }: Props) {
  return (
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-sm text-muted">{item.label}</dt>
          <dd className="break-words whitespace-pre-line">
            {item.value || "-"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
