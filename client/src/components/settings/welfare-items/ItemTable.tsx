import { Pencil, Tags } from "lucide-react";
import DataTable, { type Column } from "@/components/common/DataTable";
import IconButton from "@/components/common/IconButton";
import StatusBadge from "@/components/common/StatusBadge";
import { formatMoney } from "@/utils/money";
import { activeStatus } from "@/utils/status";
import type { WelfareItem } from "@/types/welfare-items";

interface Props {
  items: WelfareItem[];
  /** ไม่ส่งมา = ดูได้อย่างเดียว */
  onEdit?: (item: WelfareItem) => void;
  onEditPrices?: (item: WelfareItem) => void;
}

function describePrices(item: WelfareItem) {
  const variants = item.variants.filter((variant) => variant.isActive);
  const prices = variants.flatMap((variant) => variant.currentPrice ?? []);
  if (prices.length === 0) return "ยังไม่กำหนด";
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const range =
    low === high
      ? formatMoney(low)
      : `${formatMoney(low)} - ${formatMoney(high)}`;
  return prices.length < variants.length
    ? `${range} (ขาด ${variants.length - prices.length} ไซซ์)`
    : range;
}

function describeUse(item: WelfareItem) {
  return [
    item.usedInNewHire && "พนักงานใหม่",
    item.usedInSurvey && "เสื้อฟอร์มประจำปี",
  ]
    .filter(Boolean)
    .join(", ");
}

export default function ItemTable({ items, onEdit, onEditPrices }: Props) {
  const columns: Column<WelfareItem>[] = [
    { header: "รหัส", cell: (item) => item.code },
    { header: "ชื่อ", cell: (item) => item.nameTh },
    { header: "ใช้ใน", cell: describeUse },
    { header: "ราคา (บาท)", align: "right", cell: describePrices },
    {
      header: "สถานะ",
      cell: (item) => <StatusBadge status={activeStatus(item.isActive)} />,
    },
  ];
  if (onEdit && onEditPrices) {
    columns.push({
      header: "จัดการ",
      align: "right",
      cell: (item) => (
        <span className="inline-flex">
          <IconButton
            icon={Tags}
            label={`กำหนดราคา ${item.nameTh}`}
            onClick={() => onEditPrices(item)}
          />
          <IconButton
            icon={Pencil}
            label={`แก้ไข ${item.nameTh}`}
            onClick={() => onEdit(item)}
          />
        </span>
      ),
    });
  }
  return (
    <DataTable
      caption="แบบเสื้อและของสวัสดิการ"
      rows={items}
      rowKey={(item) => item.id}
      columns={columns}
    />
  );
}
