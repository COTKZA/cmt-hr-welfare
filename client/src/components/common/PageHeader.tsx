import type { ReactNode } from "react";
import { usePageTitle } from "@/hooks/usePageTitle";
import type { StatusLabel } from "@/utils/status";
import StatusBadge from "./StatusBadge";

interface Props {
  /** ไม่ส่งมา = ใช้ชื่อหน้าจาก routes.tsx */
  title?: string;
  status?: StatusLabel;
  description?: ReactNode;
  /** ปุ่มของหน้า ปุ่มหลักอยู่ขวาสุด ถ้าจอแคบจนขึ้นแถวใหม่ ปุ่มหลักอยู่บนสุด */
  actions?: ReactNode;
}

/** หัวของทุกหน้า: ชื่อ สถานะ คำอธิบาย และปุ่ม อยู่ตำแหน่งเดียวกันเสมอ */
export default function PageHeader({
  title,
  status,
  description,
  actions,
}: Props) {
  const pageTitle = usePageTitle();
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div className="min-w-0 flex-1 basis-80">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="break-words max-md:text-[22px]">
            {title ?? pageTitle}
          </h1>
          {status && <StatusBadge status={status} />}
        </div>
        {description && (
          <div className="mt-1 max-w-3xl text-muted">{description}</div>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-wrap-reverse max-sm:*:flex-1">
          {actions}
        </div>
      )}
    </header>
  );
}
