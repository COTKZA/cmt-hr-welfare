import { Plus, Printer } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import ConfirmModal from "@/components/common/ConfirmModal";
import EmptyState from "@/components/common/EmptyState";
import PageHeader from "@/components/common/PageHeader";
import Pagination from "@/components/common/Pagination";
import QueryBoundary from "@/components/common/QueryBoundary";
import MemoFilters from "@/components/memos/MemoFilters";
import MemoTable from "@/components/memos/MemoTable";
import { useCan } from "@/hooks/useAuth";
import { useDeleteMemo, useMemoList } from "@/hooks/useMemos";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { buttonClass } from "@/utils/button-class";
import type { MemoListItem } from "@/types/memos";

const MemoList = () => {
  const { values, page, filtered, setFilter, setPage, clearFilters } =
    useUrlFilters(["q", "yearBe", "departmentId", "status"]);
  const memos = useMemoList({ ...values, page });
  const remove = useDeleteMemo();
  const canWrite = useCan()("manageWelfare");
  const [deleting, setDeleting] = useState<MemoListItem | null>(null);
  const close = () => {
    setDeleting(null);
    remove.reset();
  };

  return (
    <>
      <PageHeader
        actions={
          canWrite && (
            <>
              <Link
                to="/print/memos/blank"
                target="_blank"
                className={buttonClass("secondary")}
              >
                <Printer size={18} aria-hidden /> พิมพ์ฟอร์มเปล่า
              </Link>
              <Link to="/memos/new" className={buttonClass()}>
                <Plus size={18} aria-hidden /> สร้าง Memo
              </Link>
            </>
          )
        }
      />
      <MemoFilters
        values={values}
        onChange={setFilter}
        filtered={filtered}
        onClear={clearFilters}
      />
      <QueryBoundary query={memos}>
        {(data) =>
          data.total === 0 ? (
            <EmptyState message="ไม่พบ Memo ตามเงื่อนไขนี้" />
          ) : (
            <>
              <MemoTable
                memos={data.items}
                onDelete={canWrite ? setDeleting : undefined}
              />
              <Pagination {...data} onChange={setPage} />
            </>
          )
        }
      </QueryBoundary>
      {deleting && (
        <ConfirmModal
          title="ลบ Memo"
          confirmLabel="ลบ Memo"
          pending={remove.isPending}
          error={remove.error}
          onConfirm={() => remove.mutate(deleting.id, { onSuccess: close })}
          onClose={close}
        >
          <p>
            ลบ <strong>{deleting.memoNo}</strong> {deleting.subject}{" "}
            ลบแล้วกู้คืนไม่ได้
          </p>
        </ConfirmModal>
      )}
    </>
  );
};

export default MemoList;
