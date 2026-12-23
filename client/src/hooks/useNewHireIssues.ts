import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { newHireIssuesService } from "@/services/new-hire-issues.service";
import type { ListFilters } from "@/types/common";
import type { NewHireIssueInput } from "@/types/new-hire-issues";

export function useNewHireIssues(filters: ListFilters) {
  return useQuery({
    queryKey: ["new-hire-issues", "list", filters],
    queryFn: () => newHireIssuesService.list(filters),
    placeholderData: keepPreviousData,
  });
}

export function useNewHireIssue(id: number) {
  return useQuery({
    queryKey: ["new-hire-issues", id],
    queryFn: () => newHireIssuesService.get(id),
  });
}

export function useNewHirePrint(date: string) {
  return useQuery({
    queryKey: ["new-hire-issues", "print", date],
    queryFn: () => newHireIssuesService.print(date),
  });
}

export function useSaveNewHireIssue(id?: number) {
  return useMutation({
    mutationFn: (input: NewHireIssueInput) =>
      id === undefined
        ? newHireIssuesService.create(input)
        : newHireIssuesService.update(id, input),
  });
}

export function useDeleteNewHireIssue() {
  return useMutation({
    mutationFn: newHireIssuesService.remove,
    meta: { success: "ลบเรียบร้อยแล้ว" },
  });
}

export function useReceiveNewHireIssue(id: number) {
  return useMutation({
    mutationFn: (signature: string) =>
      newHireIssuesService.receive(id, signature),
    meta: { success: "บันทึกการรับของแล้ว" },
  });
}
