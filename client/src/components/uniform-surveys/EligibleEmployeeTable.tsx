import { PenLine, Shirt, Trash2 } from "lucide-react";
import DataTable, { type Column } from "@/components/common/DataTable";
import IconButton from "@/components/common/IconButton";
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
    { header: "ชื่อ-สกุล", cell: (row) => row.employee.name },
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
      align: "right",
      cell: (row) =>
        row.status !== "RECEIVED" && (
          <span className="inline-flex">
            <IconButton
              icon={Shirt}
              label={`เลือกเสื้อให้ ${row.employee.name}`}
              onClick={() => onAction("answer", row)}
            />
            {row.status === "RESPONDED" && (
              <>
                <IconButton
                  icon={PenLine}
                  label={`ลงชื่อรับเสื้อ ${row.employee.name}`}
                  onClick={() => onAction("receive", row)}
                />
                <IconButton
                  icon={Trash2}
                  tone="danger"
                  label={`ลบคำตอบของ ${row.employee.name}`}
                  onClick={() => onAction("delete", row)}
                />
              </>
            )}
          </span>
        ),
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
