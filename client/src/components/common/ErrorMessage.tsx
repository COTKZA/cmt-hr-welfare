import { CircleAlert } from "lucide-react";
import { errorMessage } from "@/lib/api";

export default function ErrorMessage({ error }: { error: unknown }) {
  if (!error) return null;
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-control bg-danger-tint px-3 py-2 text-danger"
    >
      <CircleAlert size={18} aria-hidden className="mt-1 shrink-0" />
      {errorMessage(error)}
    </p>
  );
}
