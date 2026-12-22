import type { ReactNode } from "react";
import Button from "./Button";
import ErrorMessage from "./ErrorMessage";
import Modal from "./Modal";

interface Props {
  title: string;
  /** บอกให้ชัดว่าจะเกิดอะไรขึ้น */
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
      <div className="space-y-4">
        {children}
        <ErrorMessage error={error} />
      </div>
    </Modal>
  );
}
