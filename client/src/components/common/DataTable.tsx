import type { Key, ReactNode } from "react";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  align?: "left" | "right";
  /** On narrow containers, `title` becomes the card heading and `actions` the card footer. */
  role?: "title" | "actions";
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => Key;
  caption: string;
}

/** Longer tables scroll inside their frame so the header stays visible. */
const LONG_TABLE = 25;

const mobileCell = {
  title: "@max-4xl:order-first @max-4xl:pb-2 @max-4xl:text-[17px] font-medium",
  actions:
    "@max-4xl:order-last @max-4xl:mt-2 @max-4xl:border-t @max-4xl:border-linen @max-4xl:pt-3",
  data: "@max-4xl:flex @max-4xl:items-baseline @max-4xl:justify-between @max-4xl:gap-4 @max-4xl:py-1",
};

/** Rows become cards when the container is narrower than 896px, so actions never overflow. */
export default function DataTable<T>({
  columns,
  rows,
  rowKey,
  caption,
}: Props<T>) {
  return (
    <div className="@container">
      <div
        className={`@4xl:overflow-auto @4xl:rounded-card @4xl:border @4xl:border-linen @4xl:bg-surface ${rows.length > LONG_TABLE ? "@4xl:max-h-[75vh]" : ""}`}
      >
        <table className="w-full tabular-nums @max-4xl:block">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 z-10 bg-brass-tint @max-4xl:sr-only">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.header}
                  scope="col"
                  className={`border-b border-linen px-3 py-2.5 text-sm font-semibold whitespace-nowrap text-brass-dark @5xl:px-4 ${column.align === "right" ? "text-right" : "text-left"}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="@max-4xl:grid @max-4xl:gap-3 @xl:@max-4xl:grid-cols-2">
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                className="relative transition-colors duration-150 has-data-row-link:hover:bg-wool @max-4xl:flex @max-4xl:flex-col @max-4xl:rounded-card @max-4xl:border @max-4xl:border-linen @max-4xl:bg-surface @max-4xl:p-4 @4xl:border-linen @4xl:not-last:border-b"
              >
                {columns.map((column) => {
                  const content = column.cell(row);
                  const isData = !column.role;
                  return (
                    <td
                      key={column.header}
                      className={`@4xl:h-14 @4xl:px-3 @4xl:py-2 @5xl:px-4 ${mobileCell[column.role ?? "data"]} ${column.align === "right" ? "@4xl:text-right" : ""} ${column.role === "actions" && !content ? "@max-4xl:hidden" : ""}`}
                    >
                      {isData && (
                        <span className="shrink-0 text-sm text-muted @4xl:hidden">
                          {column.header}
                        </span>
                      )}
                      {column.role === "actions" ? (
                        // Sits above the link that covers the whole row.
                        <span className="relative z-1 inline-flex items-center gap-1 @max-4xl:flex @max-4xl:flex-wrap @max-4xl:gap-2">
                          {content}
                        </span>
                      ) : (
                        <span className={isData ? "@max-4xl:text-right" : ""}>
                          {content}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
