import type { ReactNode } from "react";
import { formatDate, formatTime } from "@/utils/date";
import { urgencyLabels } from "@/utils/status";
import type { Memo, MemoResponse, MemoUrgency } from "@/types/memos";

const DOTS = "................................";

function Check({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <span className="inline-block">
      <span
        aria-label={on ? "เลือก" : "ไม่เลือก"}
        className="mr-1 inline-flex size-[10pt] items-center justify-center border border-black align-[-1pt] text-[8pt] leading-none"
      >
        {on && "✓"}
      </span>
      {children}
    </span>
  );
}

function Signer({ role, name }: { role: string; name: string | null }) {
  return (
    <div className="text-center">
      <p className="mt-6">({name ?? DOTS})</p>
      <p>{role}</p>
    </div>
  );
}

function SignLine({
  role,
  name,
  position,
  date,
}: {
  role: string;
  name?: string | null;
  position?: string | null;
  date?: string | null;
}) {
  return (
    <div className="grid grid-cols-[3fr_2fr_1.5fr] gap-4">
      <p>
        {role} {name ?? DOTS}
      </p>
      <p>ตำแหน่ง {position ?? DOTS}</p>
      <p>วันที่ {date ? formatDate(date) : "..../..../...."}</p>
    </div>
  );
}

interface Props {
  memo: Memo;
  /** null = ยังไม่มีการตอบกลับ พิมพ์ส่วนที่ 2 เป็นช่องว่าง */
  response: MemoResponse | null;
  startsNewPage: boolean;
}

export default function MemoSheet({ memo, response, startsNewPage }: Props) {
  return (
    <div
      className={`space-y-3 ${startsNewPage ? "mt-8 break-before-page" : ""}`}
    >
      <section className="space-y-2 border border-black p-3">
        <h2 className="text-[11pt] leading-normal">
          ส่วนที่ 1 ผู้แจ้งข่าวสาร: {memo.department.nameTh}
        </h2>
        <p>เรียน: {memo.toText}</p>
        <p>สำเนาเรียน: {memo.ccText ?? "-"}</p>
        <p>เรื่อง: {memo.subject}</p>
        <p>ความสำคัญเร่งด่วนในการแจ้งผู้ที่เกี่ยวข้องให้ทราบ</p>
        <div className="grid grid-cols-3 gap-1 pl-4">
          {(Object.keys(urgencyLabels) as MemoUrgency[]).map((urgency) => (
            <Check key={urgency} on={memo.urgency === urgency}>
              {urgencyLabels[urgency]}
              {urgency === "OTHER" &&
                ` (ระบุ) ${memo.urgencyOther ?? "............"}`}
            </Check>
          ))}
        </div>
        <p>ข้อความ</p>
        <p className="min-h-[45mm] pl-4 break-words whitespace-pre-line">
          {memo.body}
        </p>
        <p>จึงเรียนมาเพื่อทราบ และ</p>
        <div className="grid grid-cols-2 gap-1 pl-4">
          <Check on={memo.reqHandle}>โปรดจัดการ</Check>
          <Check on={memo.reqFile}>โปรดเก็บเข้าแฟ้ม</Check>
          <Check on={memo.reqContact}>
            โปรดติดต่อข้าพเจ้าภายในเวลา {memo.contactByTime ?? "............"} น.
          </Check>
          <Check on={memo.reqApproval}>เพื่อการอนุมัติของท่าน</Check>
          <Check on={memo.reqReturn}>
            ส่ง {memo.returnItem ?? "...................."} คืนด้วย
          </Check>
          <Check on={memo.reqComment}>ขอความคิดเห็นจากท่าน</Check>
        </div>
        <p className="pl-4">
          <Check on={memo.reqInform}>
            แจ้งให้ผู้ที่เกี่ยวข้องทราบภายในเวลา{" "}
            {memo.informByAt ? formatTime(memo.informByAt) : "............"} น.
            วันที่ {memo.informByAt ? formatDate(memo.informByAt) : "............"}
          </Check>
        </p>
        <p className="text-center">ขอแสดงความนับถือ</p>
        <div className="grid grid-cols-3 gap-4">
          <Signer role="ผู้จัดเตรียมเอกสาร" name={memo.preparedBy} />
          <Signer role="ผู้ทบทวนเอกสาร" name={memo.reviewedBy} />
          <Signer role="ผู้อนุมัติเอกสาร" name={memo.approvedBy} />
        </div>
      </section>
      <section className="break-inside-avoid space-y-2 border border-black p-3">
        <h2 className="text-[11pt] leading-normal">
          ส่วนที่ 2 ผู้รับข่าวสาร: ตามที่ได้รับแจ้งมานั้นได้ดำเนินการแล้วตามนี้
        </h2>
        <p>ผู้ที่เกี่ยวข้องมี: {response?.relatedPersons ?? DOTS}</p>
        <p>แจ้งให้ผู้เกี่ยวข้องทราบแล้วโดย</p>
        <div className="grid grid-cols-3 gap-1 pl-4">
          <Check on={!!response?.viaDirect}>บอกกล่าวโดยตรง</Check>
          <Check on={!!response?.viaPhone}>ทางโทรศัพท์</Check>
          <Check on={!!response?.viaMeeting}>การประชุมชี้แจง</Check>
          <Check on={!!response?.viaMorningTalk}>Morning Talk</Check>
          <Check on={!!response?.viaOther}>
            อื่นๆ (ระบุ) {response?.viaOther ?? "............"}
          </Check>
        </div>
        <p>
          เมื่อวันที่{" "}
          {response?.informedAt
            ? formatDate(response.informedAt)
            : "............"}{" "}
          เวลา{" "}
          {response?.informedAt
            ? formatTime(response.informedAt)
            : "............"}{" "}
          น.
        </p>
        <p>อื่นๆ (ระบุ): {response?.otherNote ?? DOTS}</p>
        <SignLine
          role="ลงชื่อผู้แจ้ง / ผู้ดำเนินการ"
          name={response?.handledBy.name}
          position={response?.handledPosition}
          date={response?.handledDate}
        />
        <SignLine
          role="ลงชื่อผู้ตรวจสอบและอนุมัติปิด"
          name={response?.closedBy}
          position={response?.closedPosition}
          date={response?.closedDate}
        />
      </section>
    </div>
  );
}
