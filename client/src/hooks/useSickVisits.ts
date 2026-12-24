import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { sickVisitsService } from "@/services/sick-visits.service";
import type { ListFilters } from "@/types/common";
import type { SickVisitInput } from "@/types/sick-visits";

export function useSickVisits(filters: ListFilters) {
  return useQuery({
    queryKey: ["sick-visits", "list", filters],
    queryFn: () => sickVisitsService.list(filters),
    placeholderData: keepPreviousData,
  });
}

export function useSickVisit(id: number | null) {
  return useQuery({
    queryKey: ["sick-visits", id],
    queryFn: () => sickVisitsService.get(id!),
    enabled: id !== null,
  });
}

export function useSickVisitPrint(from: string, to: string) {
  return useQuery({
    queryKey: ["sick-visits", "print", from, to],
    queryFn: () => sickVisitsService.print(from, to),
  });
}

export function useSaveSickVisit(id?: number) {
  return useMutation({
    mutationFn: (input: SickVisitInput) =>
      id === undefined
        ? sickVisitsService.create(input)
        : sickVisitsService.update(id, input),
  });
}

export function useDeleteSickVisit() {
  return useMutation({
    mutationFn: sickVisitsService.remove,
    meta: { success: "ลบเรียบร้อยแล้ว" },
  });
}

export function useApproveSickVisit(id: number) {
  return useMutation({
    mutationFn: (approvedDate: string) =>
      sickVisitsService.approve(id, approvedDate),
    meta: { success: "อนุมัติแล้ว" },
  });
}

export function useReceiveSickVisit(id: number) {
  return useMutation({
    mutationFn: (input: { receivedByName: string; signature: string }) =>
      sickVisitsService.receive(id, input.receivedByName, input.signature),
    meta: { success: "บันทึกการรับของแล้ว" },
  });
}

export function useLinkMemo(id: number) {
  return useMutation({
    mutationFn: (memoId: number | null) =>
      sickVisitsService.linkMemo(id, memoId),
  });
}
