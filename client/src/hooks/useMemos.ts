import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { memosService } from "@/services/memos.service";
import type { ListFilters } from "@/types/common";
import type { MemoCreateInput, MemoResponseInput } from "@/types/memos";

export function useMemoList(filters: ListFilters, enabled = true) {
  return useQuery({
    queryKey: ["memos", "list", filters],
    queryFn: () => memosService.list(filters),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useMemoDetail(id: number) {
  return useQuery({
    queryKey: ["memos", id],
    queryFn: () => memosService.get(id),
  });
}

export function useMemoPrint(id: number) {
  return useQuery({
    queryKey: ["memos", id, "print"],
    queryFn: () => memosService.print(id),
  });
}

/** Updates omit the department and sick visit, which cannot change. */
export function useSaveMemo(id?: number) {
  return useMutation({
    mutationFn: ({ departmentId, sickVisitId, ...input }: MemoCreateInput) =>
      id === undefined
        ? memosService.create({ ...input, departmentId, sickVisitId })
        : memosService.update(id, input),
  });
}

export function useDeleteMemo() {
  return useMutation({
    mutationFn: memosService.remove,
    meta: { success: "ลบเรียบร้อยแล้ว" },
  });
}

export function useSignMemo(id: number, action: "review" | "approve") {
  return useMutation({
    mutationFn: () => memosService[action](id),
    meta: {
      success: action === "review" ? "ทบทวน Memo แล้ว" : "อนุมัติ Memo แล้ว",
    },
  });
}

export function useSaveMemoResponse(memoId: number, responseId?: number) {
  return useMutation({
    mutationFn: (input: MemoResponseInput) =>
      responseId === undefined
        ? memosService.addResponse(memoId, input)
        : memosService.updateResponse(memoId, responseId, input),
  });
}

export function useCloseMemoResponse(memoId: number, responseId: number) {
  return useMutation({
    mutationFn: (positionId: number | null) =>
      memosService.closeResponse(memoId, responseId, positionId),
    meta: { success: "ปิดเรื่องแล้ว" },
  });
}
