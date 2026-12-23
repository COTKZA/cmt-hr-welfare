import { Printer } from "lucide-react";
import type { ReactNode } from "react";
import Button from "@/components/common/Button";
import type { FormRevision } from "@/types/form-revisions";
import FormFooter from "./FormFooter";

const COMPANY = "บริษัท คาร์เปท เมกเกอร์ (ประเทศไทย) จำกัด";
const BOTH_COMPANIES = `${COMPANY} และ บริษัท คาร์เปท เมกเกอร์ พี2ดับบลิว (ประเทศไทย) จำกัด`;

interface Props {
  title: string;
  orientation: "portrait" | "landscape";
  /** แบบฟอร์มที่ใช้ร่วมกันสองบริษัท */
  bothCompanies?: boolean;
  /** ข้อความมุมขวาบน เช่น วันที่หรือเลขที่ */
  corner?: ReactNode;
  form: FormRevision | null;
  children: ReactNode;
}

export default function PrintLayout({
  title,
  orientation,
  bothCompanies = false,
  corner,
  form,
  children,
}: Props) {
  return (
    <>
      <title>{title}</title>
      <style>{`@page { size: A4 ${orientation}; margin: 10mm; }`}</style>
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-wool p-4 print:hidden">
        <Button onClick={() => window.print()}>
          <Printer size={18} aria-hidden /> พิมพ์
        </Button>
        <p
          className={`text-sm text-muted ${orientation === "landscape" ? "min-[1140px]:hidden" : "min-[800px]:hidden"}`}
        >
          เลื่อนซ้ายขวาเพื่อดูทั้งแผ่น
        </p>
      </div>
      <div
        tabIndex={0}
        role="region"
        aria-label="ตัวอย่างแบบฟอร์ม"
        className="overflow-x-auto print:overflow-visible"
      >
        <main
          className={`sheet mx-auto bg-white p-[10mm] text-black print:p-0 ${orientation === "landscape" ? "w-[297mm]" : "w-[210mm]"} print:w-auto`}
        >
          <header className="mb-3 grid grid-cols-[1fr_2fr_1fr] items-start gap-4">
            <p className="font-semibold">
              {bothCompanies ? BOTH_COMPANIES : COMPANY}
            </p>
            <h1 className="text-center">{title}</h1>
            <div className="text-right">{corner}</div>
          </header>
          {children}
          <FormFooter form={form} />
        </main>
      </div>
    </>
  );
}
