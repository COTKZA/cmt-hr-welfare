import { formatLongDate } from "@/utils/date";
import type { FormRevision } from "@/types/form-revisions";

/** รหัสฟอร์มและครั้งที่แก้ไขท้ายกระดาษ */
export default function FormFooter({ form }: { form: FormRevision | null }) {
  if (!form) return null;
  return (
    <p className="mt-auto pt-1 text-right text-[9pt]">
      Form.{form.formCode} แก้ไขครั้งที่ {String(form.revisionNo).padStart(2, "0")}{" "}
      เริ่มใช้ {formatLongDate(form.effectiveDate)}
    </p>
  );
}
