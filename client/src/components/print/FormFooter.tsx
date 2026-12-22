import { formatDate } from "@/utils/date";
import type { FormRevision } from "@/types/form-revisions";

/** รหัสฟอร์มและครั้งที่แก้ไขท้ายกระดาษ */
export default function FormFooter({ form }: { form: FormRevision | null }) {
  if (!form) return null;
  return (
    <p className="mt-2 flex justify-between text-[8pt]">
      <span>{form.formCode}</span>
      <span>แก้ไขครั้งที่ {String(form.revisionNo).padStart(2, "0")}</span>
      <span>วันที่เริ่มใช้ {formatDate(form.effectiveDate)}</span>
    </p>
  );
}
