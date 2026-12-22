import type { Key, ReactNode } from "react";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  align?: "left" | "right";
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => Key;
  caption: string;
}

/** จอเล็กกว่า 768px แต่ละแถวกลายเป็นการ์ด */
export default function DataTable<T>({
  columns,
  rows,
  rowKey,
  caption,
}: Props<T>) {
  return (
    <div className="md:max-h-[70vh] md:overflow-auto md:rounded-card md:border md:border-linen md:bg-surface">
      <table className="w-full max-md:block">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 z-10 bg-wool max-md:sr-only">
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={`border-b border-linen px-4 py-3 font-medium whitespace-nowrap ${column.align === "right" ? "text-right" : "text-left"}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-md:block max-md:space-y-3">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              className="max-md:block max-md:rounded-card max-md:border max-md:border-linen max-md:bg-surface max-md:p-4 md:border-linen md:not-last:border-b"
            >
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={`max-md:flex max-md:items-baseline max-md:justify-between max-md:gap-4 max-md:py-1 md:h-12 md:px-4 md:py-1 ${column.align === "right" ? "tabular-nums md:text-right" : ""}`}
                >
                  <span className="shrink-0 text-sm text-muted md:hidden">
                    {column.header}
                  </span>
                  <span className="max-md:text-right">{column.cell(row)}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
