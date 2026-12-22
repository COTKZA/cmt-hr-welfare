import { Check, Eye, Pencil, PenLine, Trash2 } from "lucide-react";
import DataTable from "@/components/common/DataTable";
import IconButton from "@/components/common/IconButton";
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
    return (
      <span className="inline-flex">
        <IconButton
          icon={Eye}
          label={`ดูรายละเอียด ${name}`}
          onClick={action("view")}
        />
        {canManage && visit.status === "WAITING_APPROVAL" && (
          <>
            <IconButton
              icon={Check}
              label={`อนุมัติ ${name}`}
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
        )}
        {canManage && visit.status === "WAITING_RECEIPT" && (
          <IconButton
            icon={PenLine}
            label={`ลงชื่อรับของ ${name}`}
            onClick={action("receive")}
          />
        )}
      </span>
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
        { header: "พนักงาน", cell: (visit) => visit.employee.name },
        { header: "แผนก", cell: (visit) => visit.department.nameTh },
        {
          header: "ค่าใช้จ่าย (บาท)",
          align: "right",
          cell: (visit) => formatMoney(visit.visitCost),
        },
        { header: "Memo", cell: (visit) => visit.memo?.memoNo ?? "-" },
        {
          header: "สถานะ",
          cell: (visit) => (
            <StatusBadge status={sickVisitStatus[visit.status]} />
          ),
        },
        { header: "จัดการ", align: "right", cell: actions },
      ]}
    />
  );
}
