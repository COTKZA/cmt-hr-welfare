import DataTable from "@/components/common/DataTable";
import DescriptionList from "@/components/common/DescriptionList";
import SignatureImage from "@/components/common/SignatureImage";
import { formatDate } from "@/utils/date";
import { formatMoney } from "@/utils/money";
import type { NewHireIssue } from "@/types/new-hire-issues";

export default function NewHireIssueInfo({ issue }: { issue: NewHireIssue }) {
  return (
    <div className="space-y-6">
      <DescriptionList
        items={[
          {
            label: "พนักงาน",
            value: `${issue.employee.name} (${issue.employee.code})`,
          },
          { label: "วันที่", value: formatDate(issue.issueDate) },
          { label: "แผนก", value: issue.department.nameTh },
          { label: "ตำแหน่ง", value: issue.position?.nameTh },
        ]}
      />
      {issue.signature && (
        <div>
          <p className="text-sm text-muted">ลายเซ็นผู้รับ</p>{" "}
          <SignatureImage name={issue.signature} signer={issue.employee.name} />
        </div>
      )}
      <DataTable
        caption="รายการที่เบิก"
        rows={issue.items}
        rowKey={(item) => item.variantId}
        columns={[
          { header: "แบบ", role: "title", cell: (item) => item.itemName },
          {
            header: "ไซซ์",
            cell: (item) => (item.sizeCode === "FREE" ? "-" : item.sizeCode),
          },
          { header: "จำนวน", align: "right", cell: (item) => item.quantity },
          {
            header: "ราคาต่อหน่วย (บาท)",
            align: "right",
            cell: (item) => formatMoney(item.unitPrice),
          },
          {
            header: "ราคารวม (บาท)",
            align: "right",
            cell: (item) => formatMoney(item.lineTotal),
          },
        ]}
      />
      <p className="text-right text-lg font-semibold tabular-nums">
        ราคารวมทั้งหมด {formatMoney(issue.totalPrice)} บาท
      </p>
    </div>
  );
}
