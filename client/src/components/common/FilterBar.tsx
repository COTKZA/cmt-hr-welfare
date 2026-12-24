import { SlidersHorizontal, X } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import Button from "./Button";

interface Props {
  status?: ReactNode;
  search: ReactNode;
  children: ReactNode;
  /**
   * Pass when there are several extra filters: on mobile they collapse behind a
   * button showing this count.
   */
  activeCount?: number;
  filtered: boolean;
  onClear: () => void;
}

export default function FilterBar({
  status,
  search,
  children,
  activeCount,
  filtered,
  onClear,
}: Props) {
  const moreId = useId();
  const [open, setOpen] = useState(false);
  const [clearCount, setClearCount] = useState(0);
  const collapsible = activeCount !== undefined;
  return (
    <div
      role="search"
      className="space-y-4 rounded-card border border-linen bg-surface p-4 max-sm:space-y-3 max-sm:p-3"
    >
      {status}
      {/* A new key on clear also resets the search input, which keeps its own text state. */}
      <div key={clearCount} className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 grow flex-wrap gap-2 max-sm:w-full sm:max-w-sm sm:basis-64">
          {search}
          {collapsible && (
            <Button
              variant="secondary"
              className="grow sm:hidden"
              aria-expanded={open}
              aria-controls={moreId}
              onClick={() => setOpen(!open)}
            >
              <SlidersHorizontal size={18} aria-hidden /> ตัวกรอง
              {activeCount > 0 && ` (${activeCount})`}
            </Button>
          )}
        </div>
        <div
          id={moreId}
          className={`flex flex-wrap gap-3 max-sm:w-full ${collapsible && !open ? "max-sm:hidden" : ""}`}
        >
          {children}
        </div>
        {filtered && (
          <Button
            variant="ghost"
            onClick={() => {
              onClear();
              setClearCount((count) => count + 1);
            }}
          >
            <X size={18} aria-hidden /> ล้างตัวกรอง
          </Button>
        )}
      </div>
    </div>
  );
}
