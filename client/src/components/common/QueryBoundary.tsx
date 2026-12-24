import type { UseQueryResult } from "@tanstack/react-query";
import { RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import Button from "./Button";
import ErrorMessage from "./ErrorMessage";

interface Props<T> {
  query: UseQueryResult<T>;
  /** Edit forms must wait for fresh data; stale cache could overwrite someone else's changes. */
  fresh?: boolean;
  children: (data: T) => ReactNode;
}

/** Shared loading and error states for queries. */
export default function QueryBoundary<T>({
  query,
  fresh = false,
  children,
}: Props<T>) {
  if (query.isError && query.data === undefined) {
    return (
      <div className="space-y-3">
        <ErrorMessage error={query.error} />
        <Button variant="secondary" onClick={() => void query.refetch()}>
          <RotateCw size={18} aria-hidden /> ลองใหม่
        </Button>
      </div>
    );
  }
  if (query.data === undefined || (fresh && !query.isFetchedAfterMount)) {
    return (
      <div
        role="status"
        className="space-y-4 rounded-card border border-linen bg-surface p-6"
      >
        <span className="sr-only">กำลังโหลด...</span>
        {["w-1/3", "w-full", "w-5/6", "w-2/3"].map((width) => (
          <span
            key={width}
            aria-hidden
            className={`block h-4 animate-pulse rounded bg-linen/70 ${width}`}
          />
        ))}
      </div>
    );
  }
  return children(query.data);
}
