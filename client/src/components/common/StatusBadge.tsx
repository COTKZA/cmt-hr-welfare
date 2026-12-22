import type { StatusLabel, Tone } from "@/utils/status";

const tones: Record<Tone, string> = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  neutral: "bg-linen/50 text-muted",
};

export default function StatusBadge({ status }: { status: StatusLabel }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-0.5 text-sm font-medium whitespace-nowrap ${tones[status.tone]}`}
    >
      {status.label}
    </span>
  );
}
