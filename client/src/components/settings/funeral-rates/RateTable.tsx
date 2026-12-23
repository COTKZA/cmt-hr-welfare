import { Pencil } from "lucide-react";
import DataTable, { type Column } from "@/components/common/DataTable";
import EmptyState from "@/components/common/EmptyState";
import IconButton from "@/components/common/IconButton";
import { formatDate, formatMonths } from "@/utils/date";
import { formatMoney } from "@/utils/money";
import type { FuneralRate } from "@/types/funeral-claims";

function describeService(rate: FuneralRate) {
  const from = formatMonths(rate.minServiceMonths);
  if (rate.maxServiceMonths === null) return `${from}ขึ้นไป`;
  const to = formatMonths(rate.maxServiceMonths);
  return rate.minServiceMonths === 0 ? `ต่ำกว่า ${to}` : `${from} ถึงต่ำกว่า ${to}`;
}

interface Props {
  rates: FuneralRate[];
  onEdit?: (rate: FuneralRate) => void;
}

export default function RateTable({ rates, onEdit }: Props) {
  if (rates.length === 0) {
    return (
      <EmptyState message="ยังไม่มีอัตราเงิน เมื่อกำหนดแล้วระบบจะเสนอยอดเงินให้ตอนสรุปรายการญาติเสียชีวิต" />
    );
  }
  const columns: Column<FuneralRate>[] = [
    {
      header: "ความสัมพันธ์",
      role: "title",
      cell: (rate) => rate.relationship.nameTh,
    },
    { header: "อายุงาน", cell: describeService },
    {
      header: "จำนวนเงิน (บาท)",
      align: "right",
      cell: (rate) => formatMoney(rate.amount),
    },
    { header: "เริ่มใช้", cell: (rate) => formatDate(rate.effectiveFrom) },
    {
      header: "ใช้ถึง",
      cell: (rate) =>
        rate.effectiveTo ? formatDate(rate.effectiveTo) : "ยังใช้อยู่",
    },
  ];
  if (onEdit) {
    columns.push({
      header: "จัดการ",
      role: "actions",
      align: "right",
      cell: (rate) => (
        <IconButton
          icon={Pencil}
          label={`แก้ไขอัตรา ${rate.relationship.nameTh} ${describeService(rate)}`}
          onClick={() => onEdit(rate)}
        />
      ),
    });
  }
  return (
    <DataTable
      caption="อัตราเงินสวัสดิการฌาปนกิจ"
      rows={rates}
      rowKey={(rate) => rate.id}
      columns={columns}
    />
  );
}
