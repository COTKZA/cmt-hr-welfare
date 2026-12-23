import { Pencil, Printer, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import BackLink from "@/components/common/BackLink";
import Button from "@/components/common/Button";
import Card from "@/components/common/Card";
import ConfirmModal from "@/components/common/ConfirmModal";
import PageHeader from "@/components/common/PageHeader";
import QueryBoundary from "@/components/common/QueryBoundary";
import StatusSteps from "@/components/common/StatusSteps";
import CloseResponseModal from "@/components/memos/CloseResponseModal";
import MemoInfo from "@/components/memos/MemoInfo";
import MemoResponseList from "@/components/memos/MemoResponseList";
import MemoResponseModal from "@/components/memos/MemoResponseModal";
import MemoSignModal from "@/components/memos/MemoSignModal";
import { useCan } from "@/hooks/useAuth";
import { useDeleteMemo, useMemoDetail } from "@/hooks/useMemos";
import { buttonClass } from "@/utils/button-class";
import { formatDateTime } from "@/utils/date";
import { memoStatus } from "@/utils/status";
import type { MemoResponse } from "@/types/memos";

type OpenModal =
  | { type: "review" | "approve" | "delete" }
  | { type: "respond"; response?: MemoResponse }
  | { type: "close"; response: MemoResponse };

const signed = (name: string | null, at: string | null) =>
  name && `${name}\n${formatDateTime(at)}`;

const MemoDetail = () => {
  const id = Number(useParams().id);
  const memo = useMemoDetail(id);
  const remove = useDeleteMemo();
  const navigate = useNavigate();
  const can = useCan();
  const canWrite = can("manageWelfare");
  const canApprove = can("approveMemo");
  const [modal, setModal] = useState<OpenModal | null>(null);
  const close = () => {
    setModal(null);
    remove.reset();
  };

  return (
    <>
      <BackLink to="/memos" label="รายการ Memo" />
      <QueryBoundary query={memo}>
        {(data) => (
          <>
            <PageHeader
              title={data.subject}
              status={memoStatus[data.status]}
              description={`เลขที่ ${data.memoNo}`}
              actions={
                <>
                  {" "}
                  <Link
                    to={`/print/memos/${id}`}
                    target="_blank"
                    className={buttonClass("secondary")}
                  >
                    <Printer size={18} aria-hidden /> พิมพ์
                  </Link>
                  {canWrite && data.status !== "APPROVED" && (
                    <>
                      <Button
                        variant="secondary"
                        onClick={() => setModal({ type: "delete" })}
                      >
                        <Trash2 size={18} aria-hidden /> ลบ
                      </Button>
                      <Link
                        to={`/memos/${id}/edit`}
                        className={buttonClass("secondary")}
                      >
                        <Pencil size={18} aria-hidden /> แก้ไข
                      </Link>
                    </>
                  )}
                  {data.status === "WAITING_REVIEW" && (
                    <Button onClick={() => setModal({ type: "review" })}>
                      ทบทวน
                    </Button>
                  )}
                  {canApprove && data.status === "WAITING_APPROVAL" && (
                    <Button onClick={() => setModal({ type: "approve" })}>
                      อนุมัติ
                    </Button>
                  )}
                </>
              }
            />
            <Card>
              <StatusSteps
                steps={[
                  {
                    label: "จัดเตรียม",
                    detail: signed(data.preparedBy, data.createdAt),
                    done: true,
                  },
                  {
                    label: "ทบทวน",
                    detail: signed(data.reviewedBy, data.reviewedAt),
                    done: data.reviewedAt !== null,
                  },
                  {
                    label: "อนุมัติ",
                    detail: signed(data.approvedBy, data.approvedAt),
                    done: data.approvedAt !== null,
                  },
                ]}
              />
            </Card>
            <Card title="รายละเอียด">
              <MemoInfo memo={data} />
            </Card>
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2>การตอบกลับ</h2>
                {canWrite && data.status === "APPROVED" && (
                  <Button onClick={() => setModal({ type: "respond" })}>
                    บันทึกการตอบกลับ
                  </Button>
                )}
              </div>
              <MemoResponseList
                memo={data}
                onEdit={
                  canWrite
                    ? (response) => setModal({ type: "respond", response })
                    : undefined
                }
                onCloseResponse={
                  canApprove
                    ? (response) => setModal({ type: "close", response })
                    : undefined
                }
              />
            </section>
            {(modal?.type === "review" || modal?.type === "approve") && (
              <MemoSignModal memo={data} action={modal.type} onClose={close} />
            )}
            {modal?.type === "respond" && (
              <MemoResponseModal
                memoId={id}
                response={modal.response}
                onClose={close}
              />
            )}
            {modal?.type === "close" && (
              <CloseResponseModal
                memoId={id}
                response={modal.response}
                onClose={close}
              />
            )}
            {modal?.type === "delete" && (
              <ConfirmModal
                title="ลบ Memo"
                confirmLabel="ลบ Memo"
                pending={remove.isPending}
                error={remove.error}
                onConfirm={() =>
                  remove.mutate(id, {
                    onSuccess: () => void navigate("/memos", { replace: true }),
                  })
                }
                onClose={close}
              >
                <p>
                  ลบ <strong>{data.memoNo}</strong> ลบแล้วกู้คืนไม่ได้
                </p>
              </ConfirmModal>
            )}
          </>
        )}
      </QueryBoundary>
    </>
  );
};

export default MemoDetail;
