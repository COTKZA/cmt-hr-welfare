import type { Option } from "./Select";

interface Props {
  options: Option[];
  /** ข้อความของตัวเลือกที่ไม่กรอง ไม่ส่งมา = ไม่มี */
  allLabel?: string;
  value: string;
  onChange: (value: string) => void;
}

/** กรองสถานะด้วยการกดครั้งเดียว และเห็นทุกสถานะที่มี */
export default function StatusFilter({
  options,
  allLabel,
  value,
  onChange,
}: Props) {
  const choices =
    allLabel === undefined
      ? options
      : [{ value: "", label: allLabel }, ...options];
  return (
    <div
      role="group"
      aria-label="สถานะ"
      className="flex flex-wrap gap-1 rounded-control bg-navy-tint p-1 sm:w-fit"
    >
      {choices.map((choice) => {
        const selected = String(choice.value) === value;
        return (
          <button
            key={choice.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(String(choice.value))}
            className={`h-9 rounded px-4 whitespace-nowrap transition-colors duration-150 focus-visible:-outline-offset-2 max-sm:min-w-[45%] max-sm:flex-1 pointer-coarse:h-11 ${selected ? "bg-surface font-medium text-navy shadow-sm" : "text-muted hover:text-navy"}`}
          >
            {choice.label}
          </button>
        );
      })}
    </div>
  );
}
