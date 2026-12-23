import { Pencil } from "lucide-react";
import DataTable, { type Column } from "@/components/common/DataTable";
import EmptyState from "@/components/common/EmptyState";
import IconButton from "@/components/common/IconButton";
import StatusBadge from "@/components/common/StatusBadge";
import { activeStatus } from "@/utils/status";
import type { OrganizationUnit } from "@/types/organization";

interface Props {
  noun: string;
  units: OrganizationUnit[];
  /** ไม่ส่งมา = ดูได้อย่างเดียว */
  onEdit?: (unit: OrganizationUnit) => void;
}

export default function UnitTable({ noun, units, onEdit }: Props) {
  if (units.length === 0) return <EmptyState message={`ยังไม่มี${noun}`} />;

  const columns: Column<OrganizationUnit>[] = [
    { header: "รหัส", cell: (unit) => unit.code },
    { header: `ชื่อ${noun}`, role: "title", cell: (unit) => unit.nameTh },
    {
      header: "สถานะ",
      cell: (unit) => <StatusBadge status={activeStatus(unit.isActive)} />,
    },
  ];
  if (onEdit) {
    columns.push({
      header: "จัดการ",
      role: "actions",
      align: "right",
      cell: (unit) => (
        <IconButton
          icon={Pencil}
          label={`แก้ไข ${unit.nameTh}`}
          onClick={() => onEdit(unit)}
        />
      ),
    });
  }
  return (
    <DataTable
      caption={noun}
      rows={units}
      rowKey={(unit) => unit.id}
      columns={columns}
    />
  );
}
