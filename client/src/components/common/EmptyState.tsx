import { Inbox, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  icon?: LucideIcon;
  /** Page-level heading, used by the error pages. */
  title?: string;
  message: string;
  action?: ReactNode;
}

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  message,
  action,
}: Props) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-card border border-linen bg-surface px-6 py-12 text-center">
      <span className="inline-flex size-14 items-center justify-center rounded-full bg-brass-tint text-brass-dark">
        <Icon size={26} strokeWidth={1.5} aria-hidden />
      </span>
      {title && <h1>{title}</h1>}
      <p className="max-w-md text-muted">{message}</p>
      {action}
    </div>
  );
}
