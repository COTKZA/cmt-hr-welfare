import type { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  tone?: "default" | "danger";
}

export default function IconButton({
  icon: Icon,
  label,
  onClick,
  tone = "default",
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-control transition-colors duration-150 pointer-coarse:size-11 ${tone === "danger" ? "text-danger hover:bg-danger-tint" : "text-navy hover:bg-navy-tint"}`}
    >
      <Icon size={18} aria-hidden />
    </button>
  );
}
