import DataTable, { type Column } from "@/components/common/DataTable";
import EmptyState from "@/components/common/EmptyState";
import { useSizes } from "@/hooks/useWelfareItems";
import { formatNumber } from "@/utils/money";
import type { UniformSummaryRow } from "@/types/uniform-surveys";

export default function OrderSummaryTable({
  rows,
}: {
  rows: UniformSummaryRow[];
}) {
  const { data: allSizes = [] } = useSizes();
  if (rows.length === 0) {
    return <EmptyState message="ยังไม่มีคำตอบ จึงยังไม่มียอดสั่ง" />;
  }

  const sizes = allSizes.filter((size) => size.code !== "FREE");
  const total: UniformSummaryRow = {
    itemCode: "TOTAL",
    itemName: "รวมทุกแบบ",
    sizes: {},
    total: rows.reduce((sum, row) => sum + row.total, 0),
  };
  for (const { code } of sizes) {
    total.sizes[code] = rows.reduce(
      (sum, row) => sum + (row.sizes[code] ?? 0),
      0,
    );
  }

  const columns: Column<UniformSummaryRow>[] = [
    { header: "แบบเสื้อ", role: "title", cell: (row) => row.itemName },
    ...sizes.map(({ code }): Column<UniformSummaryRow> => ({
      header: code,
      align: "right",
      cell: (row) => formatNumber(row.sizes[code] ?? 0),
    })),
    {
      header: "รวม (ตัว)",
      align: "right",
      cell: (row) => <strong>{formatNumber(row.total)}</strong>,
    },
  ];
  return (
    <DataTable
      caption="ยอดสั่งเสื้อตามแบบและไซซ์"
      rows={[...rows, total]}
      rowKey={(row) => row.itemCode}
      columns={columns}
    />
  );
}
