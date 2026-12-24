import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import Button from "./Button";
import ErrorMessage from "./ErrorMessage";
import Modal from "./Modal";

interface Props {
  title: string;
  /** Spell out the consequence of confirming. */
  children: ReactNode;
  confirmLabel: string;
  tone?: "primary" | "danger";
  pending?: boolean;
  error?: unknown;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmModal({
  title,
  children,
  confirmLabel,
  tone = "danger",
  pending = false,
  error,
  onConfirm,
  onClose,
}: Props) {
  return (
    <Modal
      title={title}
      size="small"
      onClose={onClose}
      footer={(requestClose) => (
        <>
          <Button variant="secondary" onClick={requestClose} disabled={pending}>
            ยกเลิก
          </Button>
          <Button variant={tone} onClick={onConfirm} disabled={pending}>
            {confirmLabel}
          </Button>
        </>
      )}
    >
      <div className="flex gap-4">
        {tone === "danger" && (
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-danger-tint text-danger">
            <TriangleAlert size={20} aria-hidden />
          </span>
        )}
        <div className="flex-1 space-y-4 self-center">
          {children}
          <ErrorMessage error={error} />
        </div>
      </div>
    </Modal>
  );
}
