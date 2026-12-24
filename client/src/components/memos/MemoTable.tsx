import { Trash2 } from "lucide-react";
import DataTable from "@/components/common/DataTable";
import IconButton from "@/components/common/IconButton";
import RowLink from "@/components/common/RowLink";
import StatusBadge from "@/components/common/StatusBadge";
import { formatDate } from "@/utils/date";
import { memoStatus, urgencyLabels } from "@/utils/status";
import type { MemoListItem } from "@/types/memos";

interface Props {
  memos: MemoListItem[];
  onDelete?: (memo: MemoListItem) => void;
}

export default function MemoTable({ memos, onDelete }: Props) {
  return (
    <DataTable
      caption="บันทึกข้อความ"
      rows={memos}
      rowKey={(memo) => memo.id}
      columns={[
        {
          header: "เลขที่",
          cell: (memo) => (
            <span className="whitespace-nowrap">{memo.memoNo}</span>
          ),
        },
        {
          header: "เรื่อง",
          role: "title",
          cell: (memo) => (
            <RowLink to={`/memos/${memo.id}`}>{memo.subject}</RowLink>
          ),
        },
        { header: "หน่วยงาน", cell: (memo) => memo.department.nameTh },
        {
          header: "ความเร่งด่วน",
          cell: (memo) => memo.urgencyOther ?? urgencyLabels[memo.urgency],
        },
        { header: "วันที่", cell: (memo) => formatDate(memo.createdAt) },
        {
          header: "สถานะ",
          cell: (memo) => <StatusBadge status={memoStatus[memo.status]} />,
        },
        ...(onDelete
          ? [
              {
                header: "จัดการ",
                role: "actions" as const,
                align: "right" as const,
                cell: (memo: MemoListItem) =>
                  memo.status !== "APPROVED" && (
                    <IconButton
                      icon={Trash2}
                      tone="danger"
                      label={`ลบ ${memo.memoNo}`}
                      onClick={() => onDelete(memo)}
                    />
                  ),
              },
            ]
          : []),
      ]}
    />
  );
}
