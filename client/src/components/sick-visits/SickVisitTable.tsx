import { Check, Pencil, PenLine, Trash2 } from "lucide-react";
import DataTable from "@/components/common/DataTable";
import IconButton from "@/components/common/IconButton";
import RowAction from "@/components/common/RowAction";
import RowLink from "@/components/common/RowLink";
import StatusBadge from "@/components/common/StatusBadge";
import { formatDate } from "@/utils/date";
import { formatMoney } from "@/utils/money";
import { sickVisitStatus } from "@/utils/status";
import type { SickVisit } from "@/types/sick-visits";

export type SickVisitAction =
  "view" | "edit" | "approve" | "receive" | "delete";

interface Props {
  visits: SickVisit[];
  canManage: boolean;
  onAction: (action: SickVisitAction, visit: SickVisit) => void;
}

export default function SickVisitTable({ visits, canManage, onAction }: Props) {
  const actions = (visit: SickVisit) => {
    const action = (type: SickVisitAction) => () => onAction(type, visit);
    const { name } = visit.employee;
    if (!canManage || visit.status === "RECEIVED") return null;
    if (visit.status === "WAITING_RECEIPT") {
      return (
        <RowAction
          icon={PenLine}
          text="ลงชื่อรับของ"
          target={name}
          onClick={action("receive")}
        />
      );
    }
    return (
      <>
        <RowAction
          icon={Check}
          text="อนุมัติ"
          target={name}
          onClick={action("approve")}
        />
        <IconButton
          icon={Pencil}
          label={`แก้ไข ${name}`}
          onClick={action("edit")}
        />
        <IconButton
          icon={Trash2}
          tone="danger"
          label={`ลบ ${name}`}
          onClick={action("delete")}
        />
      </>
    );
  };

  return (
    <DataTable
      caption="รายการเยี่ยมไข้"
      rows={visits}
      rowKey={(visit) => visit.id}
      columns={[
        {
          header: "วันที่เยี่ยม",
          cell: (visit) => formatDate(visit.visitDate),
        },
        {
          header: "พนักงาน",
          role: "title",
          cell: (visit) => (
            <RowLink onClick={() => onAction("view", visit)}>
              {visit.employee.name}
            </RowLink>
          ),
        },
        { header: "แผนก", cell: (visit) => visit.department.nameTh },
        {
          header: "ค่าใช้จ่าย (บาท)",
          align: "right",
          cell: (visit) => formatMoney(visit.visitCost),
        },
        {
          header: "Memo",
          cell: (visit) => (
            <span className="whitespace-nowrap">
              {visit.memo?.memoNo ?? "-"}
            </span>
          ),
        },
        {
          header: "สถานะ",
          cell: (visit) => (
            <StatusBadge status={sickVisitStatus[visit.status]} />
          ),
        },
        {
          header: "จัดการ",
          role: "actions",
          align: "right",
          cell: actions,
        },
      ]}
    />
  );
}
