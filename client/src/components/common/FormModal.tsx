import { type ReactNode, type SubmitEventHandler, useId } from "react";
import Button from "./Button";
import ErrorMessage from "./ErrorMessage";
import Modal from "./Modal";

interface Props {
  title: string;
  submitLabel?: string;
  size?: "small" | "medium" | "large";
  dirty: boolean;
  pending: boolean;
  error: unknown;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  onClose: () => void;
  children: ReactNode;
}

/** popup ที่เป็นฟอร์ม: ปุ่มยกเลิก ปุ่มบันทึก และข้อผิดพลาดจาก server */
export default function FormModal({
  title,
  submitLabel = "บันทึก",
  size,
  dirty,
  pending,
  error,
  onSubmit,
  onClose,
  children,
}: Props) {
  const formId = useId();
  return (
    <Modal
      title={title}
      size={size}
      dirty={dirty && !pending}
      onClose={onClose}
      footer={(requestClose) => (
        <>
          <Button variant="secondary" onClick={requestClose} disabled={pending}>
            ยกเลิก
          </Button>
          <Button type="submit" form={formId} disabled={pending}>
            {pending ? "กำลังบันทึก..." : submitLabel}
          </Button>
        </>
      )}
    >
      <form id={formId} onSubmit={onSubmit} noValidate className="space-y-4">
        {children}
        <ErrorMessage error={error} />
      </form>
    </Modal>
  );
}
