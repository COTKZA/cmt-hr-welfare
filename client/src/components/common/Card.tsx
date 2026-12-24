import type { ReactNode } from "react";

interface Props {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export default function Card({ title, description, actions, children }: Props) {
  return (
    <section className="rounded-card border border-linen bg-surface p-4 sm:p-6">
      {(title || actions) && (
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            {title && <h3>{title}</h3>}
            {description && <p className="text-sm text-muted">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}
