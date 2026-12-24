import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import type { FormRevision } from "@/types/form-revisions";
import PrintSheet, { type SheetHeader } from "./PrintSheet";

interface Props<T> {
  form: FormRevision | null;
  header: (page: number, pageCount: number) => SheetHeader;
  /** `<colgroup>` and `<thead>`, repeated on every page. */
  head: ReactNode;
  rows: T[];
  rowKey: (row: T) => number;
  /** Rows per page on the original paper form. */
  rowsPerPage: number;
  /** Row height in mm that makes the rows fill the page. */
  rowHeight: number;
  /** Cells of one row. `null` renders a blank row for handwriting. */
  cells: (row: T | null, index: number) => ReactNode;
  className?: string;
}

/** Splits rows by page capacity. Always returns at least one page. */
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

/** Paper form table: data first, then blank rows to fill the page. */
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
  /** Reduced capacity of pages whose long text leaves less room. */
  const [fitted, setFitted] = useState<Record<number, number>>({});
  const pages = paginate(rows, rowsPerPage, fitted);

  // Long text makes rows taller; drop one row at a time until the page fits.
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
    // Late-loading fonts can change line breaks.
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
