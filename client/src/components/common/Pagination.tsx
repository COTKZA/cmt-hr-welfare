import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatNumber } from "@/utils/money";
import Button from "./Button";

interface Props {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}

export default function Pagination({ page, pageSize, total, onChange }: Props) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const first = Math.min((page - 1) * pageSize + 1, total);
  const last = Math.min(page * pageSize, total);
  return (
    <nav
      aria-label="เปลี่ยนหน้า"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm text-muted tabular-nums">
        แสดง {formatNumber(first)} ถึง {formatNumber(last)} จาก{" "}
        {formatNumber(total)} รายการ
      </p>
      {pages > 1 && (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            disabled={page <= 1}
            onClick={() => onChange(page - 1)}
          >
            <ChevronLeft size={18} aria-hidden /> ก่อนหน้า
          </Button>
          <span className="px-2 text-sm tabular-nums">
            หน้า {page} / {pages}
          </span>
          <Button
            variant="secondary"
            disabled={page >= pages}
            onClick={() => onChange(page + 1)}
          >
            ถัดไป <ChevronRight size={18} aria-hidden />
          </Button>
        </div>
      )}
    </nav>
  );
}
