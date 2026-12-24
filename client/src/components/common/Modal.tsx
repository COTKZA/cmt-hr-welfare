import { X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import Button from "./Button";

const widths = {
  small: "max-w-md",
  medium: "max-w-xl",
  large: "max-w-3xl",
};

interface Props {
  title: string;
  onClose: () => void;
  size?: keyof typeof widths;
  /** Ask for confirmation before closing. */
  dirty?: boolean;
  /** Receives `requestClose` so a cancel button also confirms unsaved changes. */
  footer?: (requestClose: () => void) => ReactNode;
  children: ReactNode;
}

/** Base dialog for every `*Modal` component. Modals are never nested. */
export default function Modal({
  title,
  onClose,
  size = "medium",
  dirty = false,
  footer,
  children,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [askingToDiscard, setAskingToDiscard] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const requestClose = () => (dirty ? setAskingToDiscard(true) : onClose());

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      // On small screens, dock to the bottom edge at full width within thumb reach.
      className={`m-auto w-[calc(100%-2rem)] rounded-card border-t-3 border-brass bg-surface text-ink shadow-float max-sm:mb-0 max-sm:w-full max-sm:rounded-b-none ${widths[size]} max-h-[calc(100dvh-2rem)] flex-col p-0 open:flex short:max-h-[calc(100dvh-1rem)]`}
    >
      <header className="flex items-center justify-between gap-4 border-b border-linen py-2 pr-2 pl-4 sm:pl-6 short:py-0">
        <h3>{title}</h3>
        <button
          type="button"
          onClick={requestClose}
          aria-label="ปิด"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-control text-muted transition-colors duration-150 hover:bg-navy-tint hover:text-navy"
        >
          <X size={20} aria-hidden />
        </button>
      </header>
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 short:py-3">
        {children}
      </div>
      {askingToDiscard ? (
        <footer
          // Distinct keys stop React from reusing the button, which would turn
          // "keep editing" into the submit button mid-click.
          key="discard"
          className="flex flex-wrap items-center justify-end gap-3 border-t border-linen bg-warning-tint px-4 pt-4 safe-bottom sm:px-6 short:pt-2 short:[--gutter:0.5rem]"
        >
          <p role="alert" className="mr-auto font-medium">
            ข้อมูลที่กรอกยังไม่ได้บันทึก
          </p>
          <Button variant="secondary" onClick={() => setAskingToDiscard(false)}>
            กรอกต่อ
          </Button>
          <Button variant="danger" onClick={onClose}>
            ปิดโดยไม่บันทึก
          </Button>
        </footer>
      ) : (
        footer && (
          <footer
            key="actions"
            className="flex flex-wrap justify-end gap-3 border-t border-linen bg-wool px-4 pt-4 safe-bottom max-sm:*:flex-1 sm:px-6 short:pt-2 short:[--gutter:0.5rem]"
          >
            {footer(requestClose)}
          </footer>
        )
      )}
    </dialog>
  );
}
