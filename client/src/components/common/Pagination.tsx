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
  return (
    <nav
      aria-label="เปลี่ยนหน้า"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm text-muted">
        ทั้งหมด {formatNumber(total)} รายการ หน้า {page} จาก {pages}
      </p>
      {pages > 1 && (
        <div className="flex gap-2">
          <Button
            variant="secondary"
            disabled={page <= 1}
            onClick={() => onChange(page - 1)}
          >
            ก่อนหน้า
          </Button>
          <Button
            variant="secondary"
            disabled={page >= pages}
            onClick={() => onChange(page + 1)}
          >
            ถัดไป
          </Button>
        </div>
      )}
    </nav>
  );
}
