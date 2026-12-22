import { Link } from "react-router";
import DescriptionList from "@/components/common/DescriptionList";
import { formatDate, formatDateTime } from "@/utils/date";
import { urgencyLabels } from "@/utils/status";
import type { Memo } from "@/types/memos";

function requests(memo: Memo) {
  return [
    memo.reqHandle && "โปรดจัดการ",
    memo.reqFile && "โปรดเก็บเข้าแฟ้ม",
    memo.reqApproval && "เพื่อการอนุมัติของท่าน",
    memo.reqComment && "ขอความคิดเห็นจากท่าน",
    memo.reqContact && `โปรดติดต่อข้าพเจ้าภายในเวลา ${memo.contactByTime} น.`,
    memo.reqReturn && `ส่ง${memo.returnItem}คืนด้วย`,
    memo.reqInform &&
      `แจ้งให้ผู้ที่เกี่ยวข้องทราบภายใน ${formatDateTime(memo.informByAt)}`,
  ].filter((text) => text !== false);
}

const signed = (name: string | null, at: string | null) =>
  name && `${name}\n${formatDateTime(at)}`;

export default function MemoInfo({ memo }: { memo: Memo }) {
  return (
    <div className="space-y-6">
      <DescriptionList
        items={[
          { label: "เรียน", value: memo.toText },
          { label: "สำเนาเรียน", value: memo.ccText },
          { label: "หน่วยงานผู้แจ้ง", value: memo.department.nameTh },
          {
            label: "ความสำคัญเร่งด่วน",
            value: memo.urgencyOther ?? urgencyLabels[memo.urgency],
          },
        ]}
      />
      <div>
        <p className="text-sm text-muted">ข้อความ</p>
        <p className="break-words whitespace-pre-line">{memo.body}</p>
      </div>
      <DescriptionList
        items={[
          {
            label: "จึงเรียนมาเพื่อทราบ และ",
            value: requests(memo).join("\n"),
          },
          {
            label: "รายงานการเยี่ยมไข้",
            value: memo.sickVisits.map((visit) => (
              <Link
                key={visit.id}
                to={`/sick-visits?view=${visit.id}`}
                className="block text-navy underline underline-offset-4"
              >
                วันที่เยี่ยม {formatDate(visit.visitDate)}
              </Link>
            )),
          },
          {
            label: "ผู้จัดเตรียม",
            value: signed(memo.preparedBy, memo.createdAt),
          },
          {
            label: "ผู้ทบทวน",
            value: signed(memo.reviewedBy, memo.reviewedAt),
          },
          {
            label: "ผู้อนุมัติ",
            value: signed(memo.approvedBy, memo.approvedAt),
          },
        ].filter((item) => !Array.isArray(item.value) || item.value.length > 0)}
      />
    </div>
  );
}
