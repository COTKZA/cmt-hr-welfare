import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";

/** วางไว้เหนือ PageHeader */
export default function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="-mt-2 mb-2 inline-flex min-h-11 items-center gap-2 rounded-control pr-2 text-muted transition-colors duration-150 hover:text-navy"
    >
      <ArrowLeft size={18} aria-hidden /> {label}
    </Link>
  );
}
