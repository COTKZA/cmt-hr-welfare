import { Printer } from "lucide-react";
import type { ReactNode } from "react";
import Button from "@/components/common/Button";

interface Props {
  title: string;
  orientation: "portrait" | "landscape";
  /** PrintSheet ทีละแผ่น */
  children: ReactNode;
}

/** กรอบของหน้าพิมพ์: ปุ่มพิมพ์ ขนาดกระดาษ และแผ่นกระดาษเรียงลงมา */
export default function PrintLayout({ title, orientation, children }: Props) {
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
          className={`mx-auto space-y-6 pb-6 print:w-auto print:space-y-0 print:pb-0 ${orientation === "landscape" ? "sheet-landscape w-[297mm]" : "w-[210mm]"}`}
        >
          {children}
        </main>
      </div>
    </>
  );
}
