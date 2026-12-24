import type { ReactNode, Ref } from "react";
import type { FormRevision } from "@/types/form-revisions";
import FormFooter from "./FormFooter";

const COMPANY = "บริษัท คาร์เปท เมกเกอร์ (ประเทศไทย) จำกัด";
const BOTH_COMPANIES = `${COMPANY} และ บริษัท คาร์เปท เมกเกอร์ พี2ดับบลิว (ประเทศไทย) จำกัด`;

export interface SheetHeader {
  title: ReactNode;
  /** แบบฟอร์มที่ใช้ร่วมกันสองบริษัท */
  bothCompanies?: boolean;
  /** ช่องขวาบน เช่น ปี หรือเลขที่ */
  corner?: ReactNode;
  /** แถวข้อความเต็มความกว้างใต้หัวฟอร์ม */
  notes?: ReactNode[];
  /** แถบเทาคั่นหัวฟอร์มกับเนื้อหา */
  band?: boolean;
}

interface Props extends SheetHeader {
  form: FormRevision | null;
  ref?: Ref<HTMLElement>;
  children: ReactNode;
}

/** กระดาษ 1 แผ่น มีหัวและท้ายแบบฟอร์มครบทุกแผ่น */
export default function PrintSheet({
  title,
  bothCompanies = false,
  corner,
  notes = [],
  band = false,
  form,
  ref,
  children,
}: Props) {
  return (
    <section ref={ref} className="sheet">
      <header className="border border-b-0 border-black">
        <div
          className={`grid ${corner ? "grid-cols-[24%_1fr_auto]" : "grid-cols-[32%_1fr]"} divide-x divide-black`}
        >
          <p className="flex items-center justify-center p-1 text-center font-semibold text-balance">
            {bothCompanies ? BOTH_COMPANIES : COMPANY}
          </p>
          <div className="flex min-h-[14mm] flex-col items-center justify-center p-1 text-center">
            {title}
          </div>
          {corner && (
            <div className="flex min-w-[42mm] flex-col justify-center whitespace-nowrap">
              {corner}
            </div>
          )}
        </div>
        {notes.map((note, index) => (
          <p key={index} className="border-t border-black p-1 text-center">
            {note}
          </p>
        ))}
        {band && <div className="shade h-[1.5mm] border-t border-black" />}
      </header>
      {children}
      <FormFooter form={form} />
    </section>
  );
}
