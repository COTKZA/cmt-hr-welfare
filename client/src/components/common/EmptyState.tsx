import type { ReactNode } from "react";

interface Props {
  message: string;
  action?: ReactNode;
}

export default function EmptyState({ message, action }: Props) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-card border border-linen bg-surface px-6 py-12 text-center">
      <p className="text-muted">{message}</p>
      {action}
    </div>
  );
}
