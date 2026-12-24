import { type KeyboardEvent, useId, useRef, useState } from "react";
import { useEmployees } from "@/hooks/useEmployees";
import type { EmployeeSummary } from "@/types/common";

interface Props {
  value: EmployeeSummary | null;
  onChange: (value: EmployeeSummary | null) => void;
  onBlur?: () => void;
  /** Includes employees who have left. */
  includeLeft?: boolean;
  disabled?: boolean;
}

const describe = (employee: EmployeeSummary) =>
  `${employee.name} (${employee.code})`;

/** Inline employee search by name or code, used in forms instead of a nested modal. */
export default function EmployeeSelect({
  value,
  onChange,
  onBlur,
  includeLeft = false,
  disabled,
}: Props) {
  const listId = useId();
  /** `null` when not searching; the selected employee is shown instead. */
  const [text, setText] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const timer = useRef<number>(undefined);
  const open = text !== null;

  const { data, isFetching } = useEmployees(
    {
      q: query,
      pageSize: 8,
      status: includeLeft ? "ALL" : "ACTIVE",
    },
    open,
  );
  const options = data?.items ?? [];

  const search = (next: string) => {
    setText(next);
    setActive(0);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setQuery(next.trim()), 250);
  };

  const close = () => {
    window.clearTimeout(timer.current);
    setText(null);
    setQuery("");
  };

  const choose = (index: number) => {
    const employee = options.at(index);
    if (!employee) return;
    onChange({
      id: employee.id,
      code: employee.employeeCode,
      name: employee.name,
    });
    close();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(active);
    } else if (event.key === "Escape") {
      // Close only the suggestion list, not the surrounding modal.
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  };

  return (
    <span className="relative block">
      <input
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && options.length > 0 ? `${listId}-${active}` : undefined
        }
        className="control"
        placeholder="พิมพ์ชื่อหรือรหัสพนักงาน"
        autoComplete="off"
        disabled={disabled}
        value={text ?? (value ? describe(value) : "")}
        onFocus={(event) => {
          search("");
          event.target.select();
        }}
        onChange={(event) => search(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => {
          close();
          onBlur?.();
        }}
      />
      {open && (
        <span
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-20 mt-1 block max-h-72 overflow-y-auto rounded-control border border-linen bg-surface py-1 shadow-float"
        >
          {options.map((employee, index) => (
            <span
              key={employee.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              // `mousedown` fires before the input's `blur`.
              onMouseDown={(event) => {
                event.preventDefault();
                choose(index);
              }}
              onMouseEnter={() => setActive(index)}
              className={`block cursor-pointer px-3 py-2 ${index === active ? "bg-navy-tint" : ""}`}
            >
              {employee.name}
              <span className="block text-sm text-muted">
                {employee.employeeCode} · {employee.department.nameTh}
              </span>
            </span>
          ))}
          {options.length === 0 && (
            <span className="block px-3 py-2 text-muted">
              {isFetching ? "กำลังค้นหา..." : "ไม่พบพนักงาน"}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
