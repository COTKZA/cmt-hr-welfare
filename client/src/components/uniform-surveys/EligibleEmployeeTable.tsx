import { Pencil, PenLine, Shirt, Trash2 } from "lucide-react";
import DataTable, { type Column } from "@/components/common/DataTable";
import IconButton from "@/components/common/IconButton";
import RowAction from "@/components/common/RowAction";
import StatusBadge from "@/components/common/StatusBadge";
import { uniformResponseStatus } from "@/utils/status";
import type { EligibleEmployee } from "@/types/uniform-surveys";

export type ResponseAction = "answer" | "receive" | "delete";

interface Props {
  employees: EligibleEmployee[];
  canManage: boolean;
  onAction: (action: ResponseAction, row: EligibleEmployee) => void;
}

const describeItems = (row: EligibleEmployee) =>
  row.response?.items
    .map((item) => `${item.itemName} ${item.sizeCode} × ${item.quantity}`)
    .join(", ") ?? "-";

export default function EligibleEmployeeTable({
  employees,
  canManage,
  onAction,
}: Props) {
  const columns: Column<EligibleEmployee>[] = [
    { header: "รหัส", cell: (row) => row.employee.code },
    { header: "ชื่อ-สกุล", role: "title", cell: (row) => row.employee.name },
    { header: "แผนก", cell: (row) => row.departmentName },
    { header: "เสื้อที่เลือก", cell: describeItems },
    {
      header: "สถานะ",
      cell: (row) => <StatusBadge status={uniformResponseStatus[row.status]} />,
    },
  ];
  if (canManage) {
    columns.push({
      header: "จัดการ",
      role: "actions",
      align: "right",
      cell: (row) => {
        const { name } = row.employee;
        const answer = () => onAction("answer", row);
        if (row.status === "RECEIVED") return null;
        if (row.status === "NOT_RESPONDED") {
          return (
            <RowAction
              icon={Shirt}
              text="เลือกเสื้อ"
              target={name}
              onClick={answer}
            />
          );
        }
        return (
          <>
            <RowAction
              icon={PenLine}
              text="ลงชื่อรับเสื้อ"
              target={name}
              onClick={() => onAction("receive", row)}
            />
            <IconButton
              icon={Pencil}
              label={`แก้ไขเสื้อที่ ${name} เลือก`}
              onClick={answer}
            />
            <IconButton
              icon={Trash2}
              tone="danger"
              label={`ลบคำตอบของ ${name}`}
              onClick={() => onAction("delete", row)}
            />
          </>
        );
      },
    });
  }
  return (
    <DataTable
      caption="ผู้มีสิทธิรับเสื้อฟอร์ม"
      rows={employees}
      rowKey={(row) => row.employee.id}
      columns={columns}
    />
  );
}
