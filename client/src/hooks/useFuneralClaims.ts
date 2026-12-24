import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { funeralClaimsService } from "@/services/funeral-claims.service";
import type { ListFilters } from "@/types/common";
import type {
  EstimateQuery,
  FuneralClaimInput,
  FuneralRateInput,
  Relationship,
} from "@/types/funeral-claims";

export function useFuneralClaims(filters: ListFilters) {
  return useQuery({
    queryKey: ["funeral-claims", "list", filters],
    queryFn: () => funeralClaimsService.list(filters),
    placeholderData: keepPreviousData,
  });
}

export function useFuneralClaim(id: number) {
  return useQuery({
    queryKey: ["funeral-claims", id],
    queryFn: () => funeralClaimsService.get(id),
  });
}

export function useFuneralPrint(year: number) {
  return useQuery({
    queryKey: ["funeral-claims", "print", year],
    queryFn: () => funeralClaimsService.print(year),
  });
}

/** `null` while the form is incomplete. */
export function useBenefitEstimate(query: EstimateQuery | null) {
  return useQuery({
    queryKey: ["funeral-claims", "estimate", query],
    queryFn: () => funeralClaimsService.estimate(query!),
    enabled: query !== null,
  });
}

export function useSaveFuneralClaim(id?: number) {
  return useMutation({
    mutationFn: (input: FuneralClaimInput) =>
      id === undefined
        ? funeralClaimsService.create(input)
        : funeralClaimsService.update(id, input),
  });
}

export function useDeleteFuneralClaim() {
  return useMutation({
    mutationFn: funeralClaimsService.remove,
    meta: { success: "ลบเรียบร้อยแล้ว" },
  });
}

export function useSettleFuneralClaim(id: number) {
  return useMutation({
    mutationFn: (benefitAmount: number) =>
      funeralClaimsService.settle(id, benefitAmount),
    meta: { success: "สรุปเงินสวัสดิการแล้ว" },
  });
}

export function useUnsettleFuneralClaim(id: number) {
  return useMutation({
    mutationFn: () => funeralClaimsService.unsettle(id),
    meta: { success: "ยกเลิกการสรุปเงินแล้ว" },
  });
}

export function useRelationships() {
  return useQuery({
    queryKey: ["relationships"],
    queryFn: funeralClaimsService.listRelationships,
  });
}

export function useSaveRelationship(isNew: boolean) {
  return useMutation<unknown, Error, Relationship>({
    mutationFn: (input: Relationship) =>
      isNew
        ? funeralClaimsService.createRelationship(input)
        : funeralClaimsService.updateRelationship(input),
  });
}

export function useFuneralRates() {
  return useQuery({
    queryKey: ["funeral-rates"],
    queryFn: funeralClaimsService.listRates,
  });
}

export function useSaveFuneralRate(id?: number) {
  return useMutation({
    mutationFn: (input: FuneralRateInput) =>
      id === undefined
        ? funeralClaimsService.createRate(input)
        : funeralClaimsService.updateRate(id, input),
  });
}
