import ConfirmModal from "@/components/common/ConfirmModal";
import { useMe } from "@/hooks/useAuth";
import { useSignMemo } from "@/hooks/useMemos";
import type { Memo } from "@/types/memos";

const copy = {
  review: {
    title: "ทบทวน Memo",
    confirm: "ยืนยันว่าทบทวนแล้ว",
    effect: "จะส่งต่อให้ผู้อนุมัติ ถ้ามีการแก้ไขหลังจากนี้ต้องทบทวนใหม่",
  },
  approve: {
    title: "อนุมัติ Memo",
    confirm: "อนุมัติ",
    effect: "อนุมัติแล้วจะแก้ไขหรือลบไม่ได้อีก",
  },
};

interface Props {
  memo: Memo;
  action: "review" | "approve";
  onClose: () => void;
}

/** Shared by review and approval. The signer is the signed-in user. */
export default function MemoSignModal({ memo, action, onClose }: Props) {
  const sign = useSignMemo(memo.id, action);
  const { data: user } = useMe();
  const text = copy[action];
  return (
    <ConfirmModal
      title={text.title}
      tone="primary"
      confirmLabel={text.confirm}
      pending={sign.isPending}
      error={sign.error}
      onConfirm={() => sign.mutate(undefined, { onSuccess: onClose })}
      onClose={onClose}
    >
      <p>
        <strong>{memo.memoNo}</strong> {memo.subject}
      </p>
      <p>
        ลงชื่อโดย {user?.fullName} {text.effect}
      </p>
    </ConfirmModal>
  );
}
