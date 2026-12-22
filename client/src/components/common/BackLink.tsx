import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";

export default function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="inline-flex min-h-11 items-center gap-2 text-muted hover:text-ink"
    >
      <ArrowLeft size={18} aria-hidden /> {label}
    </Link>
  );
}
