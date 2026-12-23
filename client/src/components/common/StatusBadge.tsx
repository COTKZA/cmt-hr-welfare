import type { StatusLabel, Tone } from "@/utils/status";

const tones: Record<Tone, string> = {
  success: "bg-success-tint text-success",
  warning: "bg-warning-tint text-warning",
  info: "bg-navy-tint text-navy",
  neutral: "bg-linen/50 text-muted",
};

export default function StatusBadge({ status }: { status: StatusLabel }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-medium whitespace-nowrap ${tones[status.tone]}`}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {status.label}
    </span>
  );
}
