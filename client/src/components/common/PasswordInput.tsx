import { Eye, EyeOff } from "lucide-react";
import { type ComponentProps, useState } from "react";

/** ช่องรหัสผ่านที่กดดูสิ่งที่พิมพ์ได้ */
export default function PasswordInput(
  props: Omit<ComponentProps<"input">, "type" | "className">,
) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <span className="relative block">
      <input
        type={visible ? "text" : "password"}
        className="control pr-12"
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
        title={visible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
        className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-control text-muted hover:text-navy focus-visible:-outline-offset-2"
      >
        <Icon size={18} aria-hidden />
      </button>
    </span>
  );
}
