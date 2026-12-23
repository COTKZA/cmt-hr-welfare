import type { ReactNode, SubmitEventHandler } from "react";
import { useNavigate } from "react-router";
import Button from "./Button";
import ErrorMessage from "./ErrorMessage";
import UnsavedGuard from "./UnsavedGuard";

interface Props {
  dirty: boolean;
  pending: boolean;
  error: unknown;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  children: ReactNode;
}

/** กรอบของหน้าฟอร์มเต็มหน้า ปุ่มบันทึกติดอยู่ท้ายจอเสมอ */
export default function PageForm({
  dirty,
  pending,
  error,
  onSubmit,
  children,
}: Props) {
  const navigate = useNavigate();
  return (
    <form onSubmit={onSubmit} noValidate className="max-w-4xl space-y-6">
      <p className="text-sm text-muted">
        ช่องที่มี <span className="text-danger">*</span> ต้องกรอก
      </p>
      {children}
      <ErrorMessage error={error} />
      <div className="sticky bottom-0 z-10 flex justify-end gap-3 border-t border-linen-dark bg-wool pt-4 safe-bottom max-sm:*:flex-1 short:pt-2 short:[--gutter:0.5rem]">
        <Button
          variant="secondary"
          disabled={pending}
          onClick={() => void navigate(-1)}
        >
          ยกเลิก
        </Button>
        <Button type="submit" className="min-w-28" disabled={pending}>
          {pending ? "กำลังบันทึก..." : "บันทึก"}
        </Button>
      </div>
      <UnsavedGuard when={dirty} />
    </form>
  );
}
