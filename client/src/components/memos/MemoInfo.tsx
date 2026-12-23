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
        <p className="mt-1 max-w-prose border-l-3 border-brass pl-4 break-words whitespace-pre-line">
          {memo.body}
        </p>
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
                className="block w-fit text-navy underline decoration-brass underline-offset-4 pointer-coarse:py-2.5"
              >
                วันที่เยี่ยม {formatDate(visit.visitDate)}
              </Link>
            )),
          },
        ].filter((item) => !Array.isArray(item.value) || item.value.length > 0)}
      />
    </div>
  );
}
