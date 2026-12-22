import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  /** ปุ่มด้านขวา เช่น พิมพ์ หรือปุ่มหลักของหน้า */
  actions?: ReactNode;
}

export default function FilterBar({ children, actions }: Props) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      {children}
      {actions && (
        <div className="ml-auto flex flex-wrap gap-3 max-md:w-full max-md:*:w-full">
          {actions}
        </div>
      )}
    </div>
  );
}
