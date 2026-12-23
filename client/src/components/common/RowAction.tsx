import type { LucideIcon } from "lucide-react";
import Button from "./Button";

interface Props {
  icon: LucideIcon;
  /** ข้อความบนปุ่ม */
  text: string;
  /** ทำกับใครหรือเอกสารไหน ให้โปรแกรมอ่านหน้าจอ */
  target: string;
  onClick: () => void;
}

/** ปุ่มขั้นตอนถัดไปของแถวในตาราง มีข้อความกำกับ ส่วนงานรองใช้ IconButton */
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
