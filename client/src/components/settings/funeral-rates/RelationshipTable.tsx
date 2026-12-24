import { Pencil } from "lucide-react";
import DataTable, { type Column } from "@/components/common/DataTable";
import IconButton from "@/components/common/IconButton";
import StatusBadge from "@/components/common/StatusBadge";
import { activeStatus } from "@/utils/status";
import type { Relationship } from "@/types/funeral-claims";

interface Props {
  relationships: Relationship[];
  onEdit?: (relationship: Relationship) => void;
}

export default function RelationshipTable({ relationships, onEdit }: Props) {
  const columns: Column<Relationship>[] = [
    { header: "รหัส", cell: (row) => row.code },
    { header: "ความสัมพันธ์", role: "title", cell: (row) => row.nameTh },
    {
      header: "สถานะ",
      cell: (row) => <StatusBadge status={activeStatus(row.isActive)} />,
    },
  ];
  if (onEdit) {
    columns.push({
      header: "จัดการ",
      role: "actions",
      align: "right",
      cell: (row) => (
        <IconButton
          icon={Pencil}
          label={`แก้ไข ${row.nameTh}`}
          onClick={() => onEdit(row)}
        />
      ),
    });
  }
  return (
    <DataTable
      caption="ความสัมพันธ์กับพนักงาน"
      rows={relationships}
      rowKey={(row) => row.code}
      columns={columns}
    />
  );
}
