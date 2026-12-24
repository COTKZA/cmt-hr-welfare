import { useEffect } from "react";
import { useBlocker } from "react-router";
import ConfirmModal from "./ConfirmModal";

/** Warns before leaving a form with unsaved changes, on both navigation and tab close. */
export default function UnsavedGuard({ when }: { when: boolean }) {
  const blocker = useBlocker(when);

  useEffect(() => {
    if (!when) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [when]);

  if (blocker.state !== "blocked") return null;
  return (
    <ConfirmModal
      title="ออกจากหน้านี้โดยไม่บันทึก?"
      confirmLabel="ออกโดยไม่บันทึก"
      onConfirm={() => blocker.proceed()}
      onClose={() => blocker.reset()}
    >
      <p>ข้อมูลที่กรอกไว้จะหายไป</p>
    </ConfirmModal>
  );
}
