import { useMutation, useQuery } from "@tanstack/react-query";
import { organizationService } from "@/services/organization.service";
import type { UnitInput, UnitKind } from "@/types/organization";

export function useUnits<K extends UnitKind>(kind: K) {
  return useQuery({
    queryKey: [kind],
    queryFn: () => organizationService.list(kind),
    staleTime: 60_000,
  });
}

/** ตัวเลือกสำหรับช่องเลือก แสดงเฉพาะที่ใช้งานอยู่ และค่าที่เอกสารเลือกไว้เดิม */
export function useUnitOptions(kind: UnitKind, currentId?: number | null) {
  const { data = [] } = useUnits(kind);
  return data
    .filter((unit) => unit.isActive || unit.id === currentId)
    .map((unit) => ({ value: unit.id, label: unit.nameTh }));
}

export function useSaveUnit(kind: UnitKind, id?: number) {
  return useMutation({
    mutationFn: (input: UnitInput) =>
      id === undefined
        ? organizationService.create(kind, input)
        : organizationService.update(kind, id, input),
  });
}
