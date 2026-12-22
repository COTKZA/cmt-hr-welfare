import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import Button from "./Button";
import ErrorMessage from "./ErrorMessage";

interface Props<T> {
  query: UseQueryResult<T>;
  /** ฟอร์มแก้ไขต้องรอข้อมูลล่าสุด ไม่ใช้ค่าที่จำไว้ เพราะอาจเขียนทับของคนอื่น */
  fresh?: boolean;
  children: (data: T) => ReactNode;
}

/** แสดงสถานะกำลังโหลดและโหลดไม่สำเร็จ ให้เหมือนกันทุกหน้า */
export default function QueryBoundary<T>({
  query,
  fresh = false,
  children,
}: Props<T>) {
  if (query.isError && query.data === undefined) {
    return (
      <div className="space-y-3">
        <ErrorMessage error={query.error} />
        <Button variant="secondary" onClick={() => void query.refetch()}>
          ลองใหม่
        </Button>
      </div>
    );
  }
  if (query.data === undefined || (fresh && !query.isFetchedAfterMount)) {
    return (
      <p role="status" className="py-8 text-center text-muted">
        กำลังโหลด...
      </p>
    );
  }
  return children(query.data);
}
