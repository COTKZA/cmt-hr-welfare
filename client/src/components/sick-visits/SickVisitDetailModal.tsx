import { Link } from "react-router";
import Button from "@/components/common/Button";
import DescriptionList from "@/components/common/DescriptionList";
import Modal from "@/components/common/Modal";
import QueryBoundary from "@/components/common/QueryBoundary";
import SignatureImage from "@/components/common/SignatureImage";
import StatusSteps from "@/components/common/StatusSteps";
import { useSickVisit } from "@/hooks/useSickVisits";
import { buttonClass } from "@/utils/button-class";
import { formatDate, formatDateTime } from "@/utils/date";
import { formatMoney } from "@/utils/money";
import type { SickVisit } from "@/types/sick-visits";

function details(visit: SickVisit) {
  return [
    {
      label: "พนักงาน",
      value: `${visit.employee.name} (${visit.employee.code})`,
    },
    { label: "แผนก", value: visit.department.nameTh },
    { label: "ค่าใช้จ่าย (บาท)", value: formatMoney(visit.visitCost) },
    // The server omits this field for users without permission.
    ...(visit.illnessCause === undefined
      ? []
      : [{ label: "สาเหตุการเจ็บป่วย", value: visit.illnessCause }]),
    {
      label: "Memo รายงาน",
      value: visit.memo && (
        <Link
          to={`/memos/${visit.memo.id}`}
          className="block w-fit text-navy underline decoration-brass underline-offset-4 pointer-coarse:py-2.5"
        >
          {visit.memo.memoNo}
        </Link>
      ),
    },
  ];
}

const steps = (visit: SickVisit) => [
  {
    label: "เยี่ยมไข้",
    detail: formatDate(visit.visitDate),
    done: true,
  },
  {
    label: "อนุมัติ",
    detail:
      visit.approvedDate &&
      `${visit.approvedBy}\n${formatDate(visit.approvedDate)}`,
    done: visit.approvedDate !== null,
  },
  {
    label: "รับของ",
    detail:
      visit.receivedAt &&
      `${visit.receivedByName}\n${formatDateTime(visit.receivedAt)}`,
    done: visit.receivedAt !== null,
  },
];

interface Props {
  visitId: number;
  /** Omit for read-only. */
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
          <div className="space-y-6">
            <StatusSteps steps={steps(data)} />
            <DescriptionList items={details(data)} />
            {data.signature && (
              <div>
                <p className="text-sm text-muted">ลายเซ็นผู้รับ</p>{" "}
                <SignatureImage
                  name={data.signature}
                  signer={data.receivedByName ?? ""}
                />
              </div>
            )}
          </div>
        )}
      </QueryBoundary>
    </Modal>
  );
}
