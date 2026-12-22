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

/** กรอบของหน้าฟอร์มเต็มหน้า */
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
      {children}
      <ErrorMessage error={error} />
      <div className="flex flex-wrap justify-end gap-3">
        <Button
          variant="secondary"
          disabled={pending}
          onClick={() => void navigate(-1)}
        >
          ยกเลิก
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "กำลังบันทึก..." : "บันทึก"}
        </Button>
      </div>
      <UnsavedGuard when={dirty} />
    </form>
  );
}
