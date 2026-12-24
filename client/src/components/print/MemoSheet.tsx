import type { ReactNode } from "react";
import { formatDate, formatTime } from "@/utils/date";
import { urgencyLabels } from "@/utils/status";
import type { FormRevision } from "@/types/form-revisions";
import type { Memo, MemoResponse, MemoUrgency } from "@/types/memos";
import PrintSheet from "./PrintSheet";

function Check({ on, children }: { on?: boolean; children: ReactNode }) {
  return (
    <div className="flex items-end gap-1.5">
      <span
        role="img"
        aria-label={on ? "เลือก" : "ไม่เลือก"}
        className="mb-[0.5mm] inline-flex size-[4mm] shrink-0 items-center justify-center border border-black text-[9pt] leading-none"
      >
        {on && "✓"}
      </span>
      {children}
    </div>
  );
}

/** Dotted line holding a value, or left blank for handwriting. */
function Blank({
  children,
  className = "grow",
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`min-h-[5mm] min-w-0 border-b border-dotted border-black px-1 break-words ${className}`}
    >
      {children}
    </span>
  );
}

function Line({
  label,
  labelClass = "",
  children,
}: {
  label: string;
  labelClass?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-end gap-1">
      <span className={`shrink-0 font-semibold ${labelClass}`}>{label}</span>
      <span>:</span>
      <Blank>{children}</Blank>
    </div>
  );
}

function Signer({ role, name }: { role: string; name?: string | null }) {
  return (
    <div className="space-y-1 text-center">
      <Blank className="block h-[9mm]" />
      <p className="flex items-end">
        (<Blank>{name}</Blank>)
      </p>
      <p className="font-semibold">{role}</p>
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
    <div className="flex items-end gap-1">
      <span className="shrink-0 font-semibold">{role}</span>
      <Blank className="grow basis-0">{name}</Blank>
      <span className="shrink-0 font-semibold">ตำแหน่ง</span>
      <Blank className="grow basis-0">{position}</Blank>
      <span className="shrink-0 font-semibold">วันที่</span>
      <Blank className="w-[26mm] text-center">{date && formatDate(date)}</Blank>
    </div>
  );
}

interface Props {
  /** `null` prints a blank form. */
  memo: Memo | null;
  /** `null` when there is no response yet; part 2 is left blank for handwriting. */
  response: MemoResponse | null;
  form: FormRevision | null;
}

export default function MemoSheet({ memo, response, form }: Props) {
  return (
    <PrintSheet
      title={
        <h1>
          General Memorandum
          <br />
          (Internal Communication)
        </h1>
      }
      corner={
        <div className="p-1 text-center">
          <p className="font-semibold">
            No. {memo?.memoNo ?? "........-........-........"}
          </p>
          <p className="text-[8pt]">หน่วยงาน - พ.ศ. - ลำดับที่</p>
        </div>
      }
      band
      form={form}
    >
      <section className="flex grow flex-col gap-2 border border-black p-2">
        <Line label="ส่วนที่ 1 ผู้แจ้งข่าวสาร">{memo?.department.nameTh}</Line>
        <Line label="เรียน" labelClass="w-[22mm]">
          {memo?.toText}
        </Line>
        <Line label="สำเนาเรียน" labelClass="w-[22mm]">
          {memo?.ccText}
        </Line>
        <Line label="เรื่อง" labelClass="w-[22mm]">
          {memo?.subject}
        </Line>
        <p className="font-semibold underline">
          ความสำคัญเร่งด่วนในการแจ้งผู้ที่เกี่ยวข้องให้ทราบ
        </p>
        <div className="grid grid-cols-3 gap-x-4 gap-y-1.5 pl-[10mm]">
          {(Object.keys(urgencyLabels) as MemoUrgency[]).map((urgency) => (
            <Check key={urgency} on={memo?.urgency === urgency}>
              <span className="shrink-0">
                {urgencyLabels[urgency]}
                {urgency === "OTHER" && " (ระบุ)"}
              </span>
              {urgency === "OTHER" && <Blank>{memo?.urgencyOther}</Blank>}
            </Check>
          ))}
        </div>
        <p>
          <span className="font-semibold">ข้อความ</span> (กระชับ, ตรงประเด็น,
          เข้าใจง่าย)
        </p>
        <p className="ruled min-h-[45mm] grow px-1 break-words whitespace-pre-line">
          {memo?.body}
        </p>
        <div className="grid grid-cols-[3fr_2fr] gap-x-4 gap-y-1.5 pl-[10mm]">
          <div className="grid grid-cols-2">
            <p className="font-semibold">จึงเรียนมาเพื่อทราบ และ</p>
            <Check on={memo?.reqHandle}>โปรดจัดการ</Check>
          </div>
          <Check on={memo?.reqFile}>โปรดเก็บเข้าแฟ้ม</Check>
          <Check on={memo?.reqContact}>
            <span className="shrink-0">โปรดติดต่อข้าพเจ้าภายในเวลา</span>
            <Blank className="grow text-center">{memo?.contactByTime}</Blank>
            น.
          </Check>
          <Check on={memo?.reqApproval}>เพื่อการอนุมัติของท่าน</Check>
          <Check on={memo?.reqReturn}>
            ส่ง
            <Blank>{memo?.returnItem}</Blank>
            <span className="shrink-0">คืนด้วย</span>
          </Check>
          <Check on={memo?.reqComment}>ขอความคิดเห็นจากท่าน</Check>
          <div className="col-span-2">
            <Check on={memo?.reqInform}>
              <span className="shrink-0">แจ้งให้ผู้ที่เกี่ยวข้องทราบภายในเวลา</span>
              <Blank className="w-[28mm] text-center">
                {memo?.informByAt && formatTime(memo.informByAt)}
              </Blank>
              น. วันที่
              <Blank className="w-[40mm] text-center">
                {memo?.informByAt && formatDate(memo.informByAt)}
              </Blank>
            </Check>
          </div>
        </div>
        <p className="text-center font-semibold">ขอแสดงความนับถือ</p>
        <div className="grid grid-cols-3 gap-8 px-4">
          <Signer role="ผู้จัดเตรียมเอกสาร" name={memo?.preparedBy} />
          <Signer role="ผู้ทบทวนเอกสาร" name={memo?.reviewedBy} />
          <Signer role="ผู้อนุมัติเอกสาร" name={memo?.approvedBy} />
        </div>
      </section>
      <div className="shade h-[1.5mm] border-x border-black" />
      <section className="flex break-inside-avoid flex-col gap-2 border border-black p-2">
        <p>
          <span className="font-semibold">ส่วนที่ 2 ผู้รับข่าวสาร</span> :
          ตามที่ได้รับแจ้งมานั้นได้ดำเนินการแล้วตามนี้
        </p>
        <Line label="ผู้ที่เกี่ยวข้องมี">{response?.relatedPersons}</Line>
        <p className="font-semibold">แจ้งให้ผู้เกี่ยวข้องทราบแล้วโดย :</p>
        <div className="grid grid-cols-3 gap-x-4 gap-y-1.5 pl-[10mm]">
          <Check on={response?.viaDirect}>การบอกกล่าวโดยตรง</Check>
          <Check on={response?.viaPhone}>การบอกกล่าวทางโทรศัพท์</Check>
          <Check on={response?.viaMeeting}>การประชุมชี้แจง</Check>
          <Check on={response?.viaMorningTalk}>Morning Talk</Check>
          <div className="col-span-2">
            <Check on={!!response?.viaOther}>
              <span className="shrink-0">อื่นๆ (ระบุ)</span>
              <Blank>{response?.viaOther}</Blank>
            </Check>
          </div>
        </div>
        <div className="flex items-end gap-1">
          <span className="font-semibold">เมื่อวันที่</span> :
          <Blank className="w-[50mm] text-center">
            {response?.informedAt && formatDate(response.informedAt)}
          </Blank>
          <span className="font-semibold">เวลา</span>
          <Blank className="w-[30mm] text-center">
            {response?.informedAt && formatTime(response.informedAt)}
          </Blank>
          น.
        </div>
        <Line label="อื่นๆ (ระบุ)">{response?.otherNote}</Line>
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
    </PrintSheet>
  );
}
