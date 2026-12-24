import type { LucideIcon } from "lucide-react";
import { Link } from "react-router";

type Props = {
  icon: LucideIcon;
  label: string;
  tone?: "default" | "danger";
} & (
  | { onClick: () => void; to?: undefined }
  /** Navigates instead of running an action. */
  | { to: string; onClick?: undefined }
);

export default function IconButton({
  icon: Icon,
  label,
  onClick,
  to,
  tone = "default",
}: Props) {
  const className = `inline-flex size-9 shrink-0 items-center justify-center rounded-control transition-colors duration-150 pointer-coarse:size-11 ${tone === "danger" ? "text-danger hover:bg-danger-tint" : "text-navy hover:bg-navy-tint"}`;
  if (to !== undefined) {
    return (
      <Link to={to} title={label} aria-label={label} className={className}>
        <Icon size={18} aria-hidden />
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={className}
    >
      <Icon size={18} aria-hidden />
    </button>
  );
}
