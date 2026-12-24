import { PenLine, Trash2 } from "lucide-react";
import DataTable from "@/components/common/DataTable";
import IconButton from "@/components/common/IconButton";
import RowAction from "@/components/common/RowAction";
import RowLink from "@/components/common/RowLink";
import StatusBadge from "@/components/common/StatusBadge";
import { formatDate } from "@/utils/date";
import { formatMoney } from "@/utils/money";
import { newHireIssueStatus } from "@/utils/status";
import type { NewHireIssue } from "@/types/new-hire-issues";

interface Props {
  issues: NewHireIssue[];
  canManage: boolean;
  onReceive: (issue: NewHireIssue) => void;
  onDelete: (issue: NewHireIssue) => void;
}

export default function NewHireIssueTable({
  issues,
  canManage,
  onReceive,
  onDelete,
}: Props) {
  return (
    <DataTable
      caption="รายการเบิกของพนักงานเริ่มงานใหม่"
      rows={issues}
      rowKey={(issue) => issue.id}
      columns={[
        { header: "วันที่", cell: (issue) => formatDate(issue.issueDate) },
        {
          header: "พนักงาน",
          role: "title",
          cell: (issue) => (
            <RowLink to={`/new-hire-issues/${issue.id}`}>
              {issue.employee.name}
            </RowLink>
          ),
        },
        { header: "แผนก", cell: (issue) => issue.department.nameTh },
        {
          header: "เสื้อ (ตัว)",
          align: "right",
          cell: (issue) => issue.shirtQuantity,
        },
        {
          header: "กระบอกน้ำ",
          align: "right",
          cell: (issue) => issue.bottleQuantity,
        },
        {
          header: "ราคารวม (บาท)",
          align: "right",
          cell: (issue) => formatMoney(issue.totalPrice),
        },
        {
          header: "สถานะ",
          cell: (issue) => (
            <StatusBadge status={newHireIssueStatus[issue.status]} />
          ),
        },
        ...(canManage
          ? [
              {
                header: "จัดการ",
                role: "actions" as const,
                align: "right" as const,
                cell: (issue: NewHireIssue) =>
                  issue.status === "WAITING_RECEIPT" && (
                    <>
                      <RowAction
                        icon={PenLine}
                        text="ลงชื่อรับของ"
                        target={issue.employee.name}
                        onClick={() => onReceive(issue)}
                      />
                      <IconButton
                        icon={Trash2}
                        tone="danger"
                        label={`ลบรายการของ ${issue.employee.name}`}
                        onClick={() => onDelete(issue)}
                      />
                    </>
                  ),
              },
            ]
          : []),
      ]}
    />
  );
}
