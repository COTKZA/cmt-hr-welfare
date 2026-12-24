import type { ReactNode } from "react";
import { usePageTitle } from "@/hooks/usePageTitle";
import type { StatusLabel } from "@/utils/status";
import StatusBadge from "./StatusBadge";

interface Props {
  /** Defaults to the page title defined in routes.tsx. */
  title?: string;
  status?: StatusLabel;
  description?: ReactNode;
  /** The primary action goes last; it moves to the top when the buttons wrap on narrow screens. */
  actions?: ReactNode;
}

export default function PageHeader({
  title,
  status,
  description,
  actions,
}: Props) {
  const pageTitle = usePageTitle();
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div className="min-w-0 flex-1 basis-80">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="wrap-break-word max-md:text-[22px]">
            {title ?? pageTitle}
          </h1>
          {status && <StatusBadge status={status} />}
        </div>
        {description && (
          <div className="mt-1 max-w-3xl text-muted">{description}</div>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-wrap-reverse max-sm:*:flex-1">
          {actions}
        </div>
      )}
    </header>
  );
}
