import { Plus, Printer } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import Button from "@/components/common/Button";
import ConfirmModal from "@/components/common/ConfirmModal";
import EmptyState from "@/components/common/EmptyState";
import PageHeader from "@/components/common/PageHeader";
import Pagination from "@/components/common/Pagination";
import QueryBoundary from "@/components/common/QueryBoundary";
import ApproveSickVisitModal from "@/components/sick-visits/ApproveSickVisitModal";
import LinkMemoModal from "@/components/sick-visits/LinkMemoModal";
import ReceiveSickVisitModal from "@/components/sick-visits/ReceiveSickVisitModal";
import SickVisitDetailModal from "@/components/sick-visits/SickVisitDetailModal";
import SickVisitFilters from "@/components/sick-visits/SickVisitFilters";
import SickVisitFormModal from "@/components/sick-visits/SickVisitFormModal";
import SickVisitTable, {
  type SickVisitAction,
} from "@/components/sick-visits/SickVisitTable";
import { useCan } from "@/hooks/useAuth";
import { useDeleteSickVisit, useSickVisits } from "@/hooks/useSickVisits";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { buttonClass } from "@/utils/button-class";
import { today } from "@/utils/date";
import type { SickVisit } from "@/types/sick-visits";

interface OpenModal {
  type: Exclude<SickVisitAction, "view"> | "link";
  visit: SickVisit;
}

const SickVisitList = () => {
  const { values, page, filtered, setFilter, setPage, clearFilters } =
    useUrlFilters(["q", "from", "to", "departmentId", "status"]);
  // popup ที่หน้าอื่นลิงก์มาเปิดได้: view = ดูรายการ, new = เพิ่มรายการ
  const { values: popup, setFilter: setPopup } = useUrlFilters(["view", "new"]);
  const visits = useSickVisits({ ...values, page });
  const remove = useDeleteSickVisit();
  const canManage = useCan()("manageWelfare");
  const [modal, setModal] = useState<OpenModal | null>(null);
  const setView = (id: string) => setPopup("view", id, { keepPage: true });
  const setAdding = (open: boolean) =>
    setPopup("new", open ? "1" : "", { keepPage: true });
  const close = () => {
    setModal(null);
    remove.reset();
  };

  // พิมพ์ตามช่วงวันที่ที่กรองอยู่ ถ้าไม่ได้กรองใช้ตั้งแต่ต้นเดือนถึงวันนี้
  const printFrom = values.from || `${today().slice(0, 7)}-01`;
  const printTo = values.to || today();

  return (
    <>
      <PageHeader
        actions={
          <>
            <Link
              to={`/print/sick-visits?from=${printFrom}&to=${printTo}`}
              target="_blank"
              className={buttonClass("secondary")}
            >
              <Printer size={18} aria-hidden /> พิมพ์
            </Link>
            {canManage && (
              <Button onClick={() => setAdding(true)}>
                <Plus size={18} aria-hidden /> เพิ่มรายการเยี่ยมไข้
              </Button>
            )}
          </>
        }
      />
      <SickVisitFilters
        values={values}
        onChange={setFilter}
        filtered={filtered}
        onClear={clearFilters}
      />
      <QueryBoundary query={visits}>
        {(data) =>
          data.total === 0 ? (
            <EmptyState message="ไม่พบรายการเยี่ยมไข้ตามเงื่อนไขนี้" />
          ) : (
            <>
              <SickVisitTable
                visits={data.items}
                canManage={canManage}
                onAction={(type, visit) =>
                  type === "view"
                    ? setView(String(visit.id))
                    : setModal({ type, visit })
                }
              />
              <Pagination {...data} onChange={setPage} />
            </>
          )
        }
      </QueryBoundary>
      {popup.view && !modal && (
        <SickVisitDetailModal
          visitId={Number(popup.view)}
          onLinkMemo={
            canManage ? (visit) => setModal({ type: "link", visit }) : undefined
          }
          onClose={() => setView("")}
        />
      )}
      {canManage && popup.new && (
        <SickVisitFormModal onClose={() => setAdding(false)} />
      )}
      {modal?.type === "edit" && (
        <SickVisitFormModal visit={modal.visit} onClose={close} />
      )}
      {modal?.type === "approve" && (
        <ApproveSickVisitModal visit={modal.visit} onClose={close} />
      )}
      {modal?.type === "receive" && (
        <ReceiveSickVisitModal visit={modal.visit} onClose={close} />
      )}
      {modal?.type === "link" && (
        <LinkMemoModal visit={modal.visit} onClose={close} />
      )}
      {modal?.type === "delete" && (
        <ConfirmModal
          title="ลบรายการเยี่ยมไข้"
          confirmLabel="ลบรายการ"
          pending={remove.isPending}
          error={remove.error}
          onConfirm={() => remove.mutate(modal.visit.id, { onSuccess: close })}
          onClose={close}
        >
          <p>
            ลบรายการเยี่ยมไข้ของ <strong>{modal.visit.employee.name}</strong>{" "}
            ลบแล้วกู้คืนไม่ได้
          </p>
        </ConfirmModal>
      )}
    </>
  );
};

export default SickVisitList;
