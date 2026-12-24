import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import type { FormRevision } from "@/types/form-revisions";
import PrintSheet, { type SheetHeader } from "./PrintSheet";

interface Props<T> {
  form: FormRevision | null;
  header: (page: number, pageCount: number) => SheetHeader;
  /** <colgroup> และ <thead> ซ้ำทุกแผ่น */
  head: ReactNode;
  rows: T[];
  rowKey: (row: T) => number;
  /** จำนวนแถวต่อแผ่นตามแบบฟอร์มจริง */
  rowsPerPage: number;
  /** ความสูงแถว (มม.) ให้แถวครบเต็มแผ่นพอดี */
  rowHeight: number;
  /** ช่องของแถวหนึ่ง row = null คือแถวว่างไว้เขียนด้วยมือ */
  cells: (row: T | null, index: number) => ReactNode;
  className?: string;
}

/** แบ่งข้อมูลลงแผ่นตามจำนวนแถวที่แต่ละแผ่นใส่ได้ ไม่มีข้อมูลก็ได้แผ่นเปล่า 1 แผ่น */
function paginate<T>(
  rows: T[],
  rowsPerPage: number,
  fitted: Record<number, number>,
) {
  const pages: { firstIndex: number; capacity: number; rows: T[] }[] = [];
  let firstIndex = 0;
  do {
    const capacity = fitted[pages.length] ?? rowsPerPage;
    pages.push({
      firstIndex,
      capacity,
      rows: rows.slice(firstIndex, firstIndex + capacity),
    });
    firstIndex += capacity;
  } while (firstIndex < rows.length);
  return pages;
}

/** ตารางแบบฟอร์ม: ข้อมูลเรียงจากแถวแรก แถวที่เหลือว่างไว้จนเต็มแผ่น เกินหนึ่งแผ่นขึ้นแผ่นใหม่ */
export default function PrintTable<T>({
  form,
  header,
  head,
  rows,
  rowKey,
  rowsPerPage,
  rowHeight,
  cells,
  className,
}: Props<T>) {
  const sheets = useRef<(HTMLElement | null)[]>([]);
  /** จำนวนแถวของแผ่นที่มีข้อความยาวจนใส่ได้ไม่ครบ rowsPerPage */
  const [fitted, setFitted] = useState<Record<number, number>>({});
  const pages = paginate(rows, rowsPerPage, fitted);

  // แถวที่ข้อความยาวสูงกว่าปกติ ลดแถวของแผ่นนั้นทีละแถวจนพอดีกระดาษ
  useLayoutEffect(() => {
    const fit = () => {
      const page = pages.findIndex(({ capacity }, index) => {
        const sheet = sheets.current[index];
        if (!sheet || capacity === 1) return false;
        const paper = parseFloat(getComputedStyle(sheet).minHeight);
        return sheet.offsetHeight > paper + 1;
      });
      if (page >= 0) {
        setFitted({ ...fitted, [page]: pages[page].capacity - 1 });
      }
    };
    fit();
    // ฟอนต์มาทีหลังอาจเปลี่ยนการตัดบรรทัด
    document.fonts.addEventListener("loadingdone", fit);
    return () => document.fonts.removeEventListener("loadingdone", fit);
  });

  const height = { height: `${rowHeight}mm` };
  return pages.map((page, pageIndex) => (
    <PrintSheet
      key={pageIndex}
      ref={(element) => {
        sheets.current[pageIndex] = element;
      }}
      form={form}
      {...header(pageIndex + 1, pages.length)}
    >
      <table className={className}>
        {head}
        <tbody>
          {Array.from({ length: page.capacity }, (_, index) => {
            const row = page.rows.at(index) ?? null;
            return (
              <tr key={row ? rowKey(row) : `blank-${index}`} style={height}>
                {cells(row, page.firstIndex + index)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </PrintSheet>
  ));
}
