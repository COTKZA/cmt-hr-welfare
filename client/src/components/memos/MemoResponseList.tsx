import Button from "@/components/common/Button";
import Card from "@/components/common/Card";
import DescriptionList from "@/components/common/DescriptionList";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";
import { formatDate, formatDateTime } from "@/utils/date";
import type { Memo, MemoResponse } from "@/types/memos";

const channels = (response: MemoResponse) =>
  [
    response.viaDirect && "บอกกล่าวโดยตรง",
    response.viaPhone && "ทางโทรศัพท์",
    response.viaMeeting && "การประชุมชี้แจง",
    response.viaMorningTalk && "Morning Talk",
    response.viaOther,
  ]
    .filter(Boolean)
    .join(", ");

const signer = (name: string, position: string | null, date: string | null) =>
  `${name}${position ? ` (${position})` : ""}\n${formatDate(date)}`;

interface Props {
  memo: Memo;
  onEdit?: (response: MemoResponse) => void;
  onCloseResponse?: (response: MemoResponse) => void;
}

export default function MemoResponseList({
  memo,
  onEdit,
  onCloseResponse,
}: Props) {
  if (memo.responses.length === 0) {
    return (
      <EmptyState
        message={
          memo.status === "APPROVED"
            ? "ยังไม่มีการตอบกลับ"
            : "บันทึกการตอบกลับได้เมื่อ Memo อนุมัติแล้ว"
        }
      />
    );
  }
  return memo.responses.map((response, index) => (
    <Card
      key={response.id}
      title={`การตอบกลับที่ ${index + 1}`}
      actions={
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge
            status={
              response.closedDate
                ? { label: "ปิดแล้ว", tone: "success" }
                : { label: "รอปิดเรื่อง", tone: "warning" }
            }
          />
          {!response.closedDate && onEdit && (
            <Button variant="secondary" onClick={() => onEdit(response)}>
              แก้ไข
            </Button>
          )}
          {!response.closedDate && onCloseResponse && (
            <Button
              variant="secondary"
              onClick={() => onCloseResponse(response)}
            >
              ปิดเรื่อง
            </Button>
          )}
        </div>
      }
    >
      <DescriptionList
        items={[
          { label: "ผู้ที่เกี่ยวข้อง", value: response.relatedPersons },
          { label: "แจ้งโดย", value: channels(response) },
          { label: "แจ้งเมื่อ", value: formatDateTime(response.informedAt) },
          { label: "อื่นๆ", value: response.otherNote },
          {
            label: "ผู้แจ้ง / ผู้ดำเนินการ",
            value: signer(
              response.handledBy.name,
              response.handledPosition,
              response.handledDate,
            ),
          },
          {
            label: "ผู้ตรวจสอบและอนุมัติปิด",
            value:
              response.closedBy &&
              signer(
                response.closedBy,
                response.closedPosition,
                response.closedDate,
              ),
          },
        ]}
      />
    </Card>
  ));
}
