import { Plus, Printer } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import ConfirmModal from "@/components/common/ConfirmModal";
import EmptyState from "@/components/common/EmptyState";
import PageHeader from "@/components/common/PageHeader";
import Pagination from "@/components/common/Pagination";
import QueryBoundary from "@/components/common/QueryBoundary";
import NewHireIssueFilters from "@/components/new-hire-issues/NewHireIssueFilters";
import NewHireIssueTable from "@/components/new-hire-issues/NewHireIssueTable";
import ReceiveIssueModal from "@/components/new-hire-issues/ReceiveIssueModal";
import { useCan } from "@/hooks/useAuth";
import {
  useDeleteNewHireIssue,
  useNewHireIssues,
} from "@/hooks/useNewHireIssues";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { buttonClass } from "@/utils/button-class";
import { formatDate, today } from "@/utils/date";
import type { NewHireIssue } from "@/types/new-hire-issues";

const NewHireIssueList = () => {
  const { values, page, filtered, setFilter, setPage, clearFilters } =
    useUrlFilters(["q", "from", "to", "departmentId", "status"]);
  const issues = useNewHireIssues({ ...values, page });
  const remove = useDeleteNewHireIssue();
  const canManage = useCan()("manageWelfare");
  const [modal, setModal] = useState<{
    type: "receive" | "delete";
    issue: NewHireIssue;
  } | null>(null);
  const close = () => {
    setModal(null);
    remove.reset();
  };
  // แบบฟอร์มเป็นรายวัน ใช้วันที่เริ่มต้นที่กรองอยู่ ถ้าไม่ได้กรองใช้วันนี้
  const printDate = values.from || today();

  return (
    <>
      <PageHeader
        actions={
          <>
            <Link
              to={`/print/new-hire-issues?date=${printDate}`}
              target="_blank"
              className={buttonClass("secondary")}
            >
              <Printer size={18} aria-hidden /> พิมพ์ {formatDate(printDate)}
            </Link>
            {canManage && (
              <Link to="/new-hire-issues/new" className={buttonClass()}>
                <Plus size={18} aria-hidden /> สร้างรายการเบิก
              </Link>
            )}
          </>
        }
      />
      <NewHireIssueFilters
        values={values}
        onChange={setFilter}
        filtered={filtered}
        onClear={clearFilters}
      />
      <QueryBoundary query={issues}>
        {(data) =>
          data.total === 0 ? (
            <EmptyState message="ไม่พบรายการเบิกตามเงื่อนไขนี้" />
          ) : (
            <>
              <NewHireIssueTable
                issues={data.items}
                canManage={canManage}
                onReceive={(issue) => setModal({ type: "receive", issue })}
                onDelete={(issue) => setModal({ type: "delete", issue })}
              />
              <Pagination {...data} onChange={setPage} />
            </>
          )
        }
      </QueryBoundary>
      {modal?.type === "receive" && (
        <ReceiveIssueModal issue={modal.issue} onClose={close} />
      )}
      {modal?.type === "delete" && (
        <ConfirmModal
          title="ลบรายการเบิก"
          confirmLabel="ลบรายการ"
          pending={remove.isPending}
          error={remove.error}
          onConfirm={() => remove.mutate(modal.issue.id, { onSuccess: close })}
          onClose={close}
        >
          <p>
            ลบรายการเบิกของ <strong>{modal.issue.employee.name}</strong>{" "}
            ลบแล้วกู้คืนไม่ได้
          </p>
        </ConfirmModal>
      )}
    </>
  );
};

export default NewHireIssueList;
