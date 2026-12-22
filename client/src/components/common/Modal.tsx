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
  /** กรอกค้างไว้: ถามก่อนปิด */
  dirty?: boolean;
  /** รับ requestClose ไปใช้กับปุ่มยกเลิก เพื่อให้ถามก่อนปิดเหมือนกัน */
  footer?: (requestClose: () => void) => ReactNode;
  children: ReactNode;
}

/** กรอบ popup กลาง ทุก *Modal ใช้ตัวนี้ และไม่เปิดซ้อนกัน */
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
      className={`m-auto w-[calc(100%-2rem)] rounded-card bg-surface text-ink shadow-float ${widths[size]} max-h-[calc(100dvh-2rem)] flex-col p-0 open:flex`}
    >
      <header className="flex items-center justify-between gap-4 border-b border-linen py-2 pr-2 pl-6">
        <h3>{title}</h3>
        <button
          type="button"
          onClick={requestClose}
          aria-label="ปิด"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-control hover:bg-wool"
        >
          <X size={20} aria-hidden />
        </button>
      </header>
      <div className="flex-1 overflow-y-auto px-6 py-4">{children}</div>
      {askingToDiscard ? (
        <footer
          // key ต่างกัน ไม่ให้ React ใช้ปุ่มเดิมซ้ำ มิฉะนั้นปุ่ม "กรอกต่อ" จะกลายเป็นปุ่มบันทึกระหว่างที่กด
          key="discard"
          className="flex flex-wrap items-center justify-end gap-3 border-t border-linen bg-wool px-6 py-4"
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
            className="flex flex-wrap justify-end gap-3 border-t border-linen px-6 py-4"
          >
            {footer(requestClose)}
          </footer>
        )
      )}
    </dialog>
  );
}
