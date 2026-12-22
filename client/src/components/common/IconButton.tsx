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
      className={`inline-flex size-11 items-center justify-center rounded-control transition-colors duration-150 hover:bg-wool ${tone === "danger" ? "text-danger" : "text-navy"}`}
    >
      <Icon size={18} aria-hidden />
    </button>
  );
}
