import { Link } from "react-router";
import Button from "@/components/common/Button";
import DescriptionList from "@/components/common/DescriptionList";
import Modal from "@/components/common/Modal";
import QueryBoundary from "@/components/common/QueryBoundary";
import SignatureImage from "@/components/common/SignatureImage";
import StatusBadge from "@/components/common/StatusBadge";
import { useSickVisit } from "@/hooks/useSickVisits";
import { buttonClass } from "@/utils/button-class";
import { formatDate, formatDateTime } from "@/utils/date";
import { formatMoney } from "@/utils/money";
import { sickVisitStatus } from "@/utils/status";
import type { SickVisit } from "@/types/sick-visits";

function details(visit: SickVisit) {
  return [
    {
      label: "พนักงาน",
      value: `${visit.employee.name} (${visit.employee.code})`,
    },
    { label: "แผนก", value: visit.department.nameTh },
    { label: "วันที่เยี่ยมไข้", value: formatDate(visit.visitDate) },
    { label: "ค่าใช้จ่าย (บาท)", value: formatMoney(visit.visitCost) },
    // server ไม่ส่งช่องนี้มาให้ผู้ที่ไม่มีสิทธิ์
    ...(visit.illnessCause === undefined
      ? []
      : [{ label: "สาเหตุการเจ็บป่วย", value: visit.illnessCause }]),
    {
      label: "อนุมัติ",
      value:
        visit.approvedDate &&
        `${visit.approvedBy}\n${formatDate(visit.approvedDate)}`,
    },
    {
      label: "รับของ",
      value:
        visit.receivedAt &&
        `${visit.receivedByName}\n${formatDateTime(visit.receivedAt)}`,
    },
    {
      label: "Memo รายงาน",
      value: visit.memo && (
        <Link
          to={`/memos/${visit.memo.id}`}
          className="text-navy underline underline-offset-4"
        >
          {visit.memo.memoNo}
        </Link>
      ),
    },
  ];
}

interface Props {
  visitId: number;
  /** ไม่ส่งมา = ดูได้อย่างเดียว */
  onLinkMemo?: (visit: SickVisit) => void;
  onClose: () => void;
}

export default function SickVisitDetailModal({
  visitId,
  onLinkMemo,
  onClose,
}: Props) {
  const query = useSickVisit(visitId);
  const visit = query.data;

  return (
    <Modal
      title="รายละเอียดการเยี่ยมไข้"
      onClose={onClose}
      footer={() => (
        <>
          {visit && onLinkMemo && (
            <>
              <Button variant="secondary" onClick={() => onLinkMemo(visit)}>
                {visit.memo ? "เปลี่ยน Memo" : "ผูกกับ Memo ที่มีอยู่"}
              </Button>
              {!visit.memo && (
                <Link
                  to={`/memos/new?sickVisitId=${visit.id}`}
                  className={buttonClass("secondary")}
                >
                  สร้าง Memo รายงาน
                </Link>
              )}
            </>
          )}
          <Button onClick={onClose}>ปิด</Button>
        </>
      )}
    >
      <QueryBoundary query={query}>
        {(data) => (
          <div className="space-y-4">
            <StatusBadge status={sickVisitStatus[data.status]} />
            <DescriptionList items={details(data)} />
            {data.signature && (
              <SignatureImage
                name={data.signature}
                signer={data.receivedByName ?? ""}
              />
            )}
          </div>
        )}
      </QueryBoundary>
    </Modal>
  );
}
