import { useParams, useSearchParams } from "react-router";
import BackLink from "@/components/common/BackLink";
import EmptyState from "@/components/common/EmptyState";
import PageHeader from "@/components/common/PageHeader";
import QueryBoundary from "@/components/common/QueryBoundary";
import MemoFormFields from "@/components/memos/MemoFormFields";
import { useMemoDetail } from "@/hooks/useMemos";
import { useSickVisit } from "@/hooks/useSickVisits";
import { formatLongDate } from "@/utils/date";
import type { SickVisit } from "@/types/sick-visits";

/** ข้อความตั้งต้นของรายงานการเยี่ยมไข้ ไม่ใส่สาเหตุการป่วย เพราะผู้บริหารเปิด Memo ได้ */
function reportOf(visit: SickVisit) {
  return {
    subject: "รายงานการเยี่ยมไข้พนักงาน",
    body: `ได้เยี่ยมไข้ ${visit.employee.name} แผนก${visit.department.nameTh} เมื่อวันที่ ${formatLongDate(visit.visitDate)}`,
  };
}

const EditMemo = ({ id }: { id: number }) => {
  const memo = useMemoDetail(id);
  return (
    <>
      <BackLink to={`/memos/${id}`} label="กลับไปที่ Memo" />
      <PageHeader />
      <QueryBoundary query={memo} fresh>
        {(data) =>
          data.status === "APPROVED" ? (
            <EmptyState message="Memo ที่อนุมัติแล้วแก้ไขไม่ได้" />
          ) : (
            <MemoFormFields memo={data} />
          )
        }
      </QueryBoundary>
    </>
  );
};

const SickVisitReport = ({ sickVisitId }: { sickVisitId: number }) => {
  const visit = useSickVisit(sickVisitId);
  return (
    <>
      <BackLink to="/sick-visits" label="รายการเยี่ยมไข้" />
      <PageHeader title="สร้าง Memo รายงานการเยี่ยมไข้" />
      <QueryBoundary query={visit}>
        {(data) => (
          <MemoFormFields sickVisitId={sickVisitId} initial={reportOf(data)} />
        )}
      </QueryBoundary>
    </>
  );
};

const MemoForm = () => {
  const { id } = useParams();
  const sickVisitId = Number(useSearchParams()[0].get("sickVisitId"));

  if (id) return <EditMemo id={Number(id)} />;
  if (sickVisitId) return <SickVisitReport sickVisitId={sickVisitId} />;
  return (
    <>
      <BackLink to="/memos" label="รายการ Memo" />
      <PageHeader />
      <MemoFormFields />
    </>
  );
};

export default MemoForm;
