import type { LucideIcon } from "lucide-react";
import Button from "./Button";

interface Props {
  icon: LucideIcon;
  text: string;
  /** Who or what the action applies to, announced by screen readers. */
  target: string;
  onClick: () => void;
}

/** Labelled button for a row's next step. Use IconButton for secondary actions. */
export default function RowAction({
  icon: Icon,
  text,
  target,
  onClick,
}: Props) {
  return (
    <Button
      variant="secondary"
      size="small"
      aria-label={`${text} ${target}`}
      onClick={onClick}
    >
      <Icon size={16} aria-hidden /> {text}
    </Button>
  );
}
