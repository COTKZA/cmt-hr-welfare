import { Eraser } from "lucide-react";
import { type PointerEvent, useRef, useState } from "react";
import Button from "./Button";
import ErrorMessage from "./ErrorMessage";
import FormField from "./FormField";
import Modal from "./Modal";

const WIDTH = 640;
const HEIGHT = 240;

interface Props {
  title: string;
  description: string;
  /** ให้กรอกชื่อผู้รับด้วย (เยี่ยมไข้ ผู้รับอาจเป็นญาติ) */
  receiverName?: string;
  pending: boolean;
  error: unknown;
  onSubmit: (signature: string, receiverName: string) => void;
  onClose: () => void;
}

/** ลงชื่อรับของ ใช้ร่วมกัน 3 งาน: เยี่ยมไข้ พนักงานใหม่ เสื้อฟอร์ม */
export default function SignatureModal({
  title,
  description,
  receiverName,
  pending,
  error,
  onSubmit,
  onClose,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [signed, setSigned] = useState(false);
  const [name, setName] = useState(receiverName ?? "");
  const [problem, setProblem] = useState<string | null>(null);
  const needsName = receiverName !== undefined;

  const pointAt = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return [
      ((event.clientX - box.left) / box.width) * WIDTH,
      ((event.clientY - box.top) / box.height) * HEIGHT,
    ] as const;
  };

  const start = (event: PointerEvent<HTMLCanvasElement>) => {
    const context = event.currentTarget.getContext("2d");
    if (!context) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = true;
    context.lineWidth = 3;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#1c2333";
    context.beginPath();
    context.moveTo(...pointAt(event));
  };

  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    const context = event.currentTarget.getContext("2d");
    if (!drawing.current || !context) return;
    context.lineTo(...pointAt(event));
    context.stroke();
    setSigned(true);
    setProblem(null);
  };

  const clear = () => {
    canvasRef.current?.getContext("2d")?.clearRect(0, 0, WIDTH, HEIGHT);
    setSigned(false);
  };

  const submit = () => {
    if (needsName && !name.trim()) return setProblem("กรุณากรอกชื่อผู้รับ");
    if (!signed) return setProblem("กรุณาลงชื่อในกรอบ");
    onSubmit(canvasRef.current!.toDataURL("image/png"), name.trim());
  };

  return (
    <Modal
      title={title}
      dirty={signed && !pending}
      onClose={onClose}
      footer={(requestClose) => (
        <>
          <Button variant="secondary" onClick={requestClose} disabled={pending}>
            ยกเลิก
          </Button>
          <Button onClick={submit} disabled={pending}>
            {pending ? "กำลังบันทึก..." : "ยืนยันรับของ"}
          </Button>
        </>
      )}
    >
      <div className="space-y-4 short:space-y-2">
        <p>{description}</p>
        {needsName && (
          <FormField label="ชื่อผู้รับ" required>
            <input
              className="control"
              value={name}
              maxLength={200}
              onChange={(event) => setName(event.target.value)}
            />
          </FormField>
        )}
        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="font-medium">
              ลายเซ็น <span className="text-danger">*</span>
            </span>
            <Button
              variant="ghost"
              size="small"
              onClick={clear}
              disabled={!signed}
            >
              <Eraser size={16} aria-hidden /> ล้างลายเซ็น
            </Button>
          </div>
          <canvas
            ref={canvasRef}
            width={WIDTH}
            height={HEIGHT}
            aria-label="กรอบลงลายเซ็น ใช้นิ้ว ปากกา หรือเมาส์"
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={() => (drawing.current = false)}
            onPointerCancel={() => (drawing.current = false)}
            // กว้างไม่เกินที่จะเห็นทั้งกรอบโดยไม่ต้องเลื่อน เพราะลากในกรอบคือการเขียน ไม่ใช่การเลื่อนจอ
            className="w-[min(100%,calc((100dvh-15rem)*8/3))] cursor-crosshair touch-none rounded-control border-2 border-dashed border-linen-dark bg-white"
          />
          <p className="mt-1 text-sm text-muted short:hidden">
            ใช้นิ้ว ปากกา หรือเมาส์เขียนในกรอบ
          </p>
        </div>
        {problem && (
          <p role="alert" className="text-danger">
            {problem}
          </p>
        )}
        <ErrorMessage error={error} />
      </div>
    </Modal>
  );
}
