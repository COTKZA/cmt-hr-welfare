import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { employeesService } from "@/services/employees.service";
import type { ListFilters } from "@/types/common";
import type { EmployeeInput } from "@/types/employees";

export function useEmployees(filters: ListFilters, enabled = true) {
  return useQuery({
    queryKey: ["employees", "list", filters],
    queryFn: () => employeesService.list(filters),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useEmployee(id: number) {
  return useQuery({
    queryKey: ["employees", id],
    queryFn: () => employeesService.get(id),
  });
}

export function useWelfareHistory(id: number) {
  return useQuery({
    queryKey: ["employees", id, "welfare-history"],
    queryFn: () => employeesService.welfareHistory(id),
  });
}

export function useSaveEmployee(id?: number) {
  return useMutation<unknown, Error, EmployeeInput>({
    mutationFn: (input) =>
      id === undefined
        ? employeesService.create(input)
        : employeesService.update(id, input),
  });
}

export function useSetEndDate(id: number) {
  return useMutation({
    mutationFn: (endDate: string | null) =>
      employeesService.setEndDate(id, endDate),
  });
}
