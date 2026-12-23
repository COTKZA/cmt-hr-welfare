import { useState } from "react";
import FormModal from "@/components/common/FormModal";
import QueryBoundary from "@/components/common/QueryBoundary";
import SearchInput from "@/components/common/SearchInput";
import { useMemoList } from "@/hooks/useMemos";
import { useLinkMemo } from "@/hooks/useSickVisits";
import type { SickVisit } from "@/types/sick-visits";

interface Props {
  visit: SickVisit;
  onClose: () => void;
}

export default function LinkMemoModal({ visit, onClose }: Props) {
  const link = useLinkMemo(visit.id);
  const linked = visit.memo;
  const [search, setSearch] = useState("");
  const [memoId, setMemoId] = useState<number | null>(linked?.id ?? null);
  const memos = useMemoList({ q: search, pageSize: 10 });

  const choice = (id: number | null, label: string) => (
    <label
      key={id ?? "none"}
      className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 transition-colors duration-150 hover:bg-wool has-checked:bg-navy-tint"
    >
      <input
        type="radio"
        name="memo"
        className="size-5 shrink-0 accent-navy"
        checked={memoId === id}
        onChange={() => setMemoId(id)}
      />
      {label}
    </label>
  );

  return (
    <FormModal
      title={`ผูก Memo กับการเยี่ยมไข้ ${visit.employee.name}`}
      dirty={memoId !== (linked?.id ?? null)}
      pending={link.isPending}
      error={link.error}
      onClose={onClose}
      onSubmit={(event) => {
        event.preventDefault();
        link.mutate(memoId, { onSuccess: onClose });
      }}
    >
      <SearchInput label="ค้นหาเรื่องหรือผู้รับ" value={search} onChange={setSearch} />
      <QueryBoundary query={memos}>
        {(data) => (
          <div className="divide-y divide-linen rounded-control border border-linen">
            {linked && choice(null, "ไม่ผูกกับ Memo")}
            {linked &&
              !data.items.some((memo) => memo.id === linked.id) &&
              choice(linked.id, `${linked.memoNo} (ที่ผูกอยู่)`)}
            {data.items.map((memo) =>
              choice(memo.id, `${memo.memoNo} ${memo.subject}`),
            )}
            {data.items.length === 0 && (
              <p className="px-3 py-2 text-muted">ไม่พบ Memo</p>
            )}
          </div>
        )}
      </QueryBoundary>
    </FormModal>
  );
}
