import { useMutation, useQuery } from "@tanstack/react-query";
import { welfareItemsService } from "@/services/welfare-items.service";
import type { WelfareItemInput } from "@/types/welfare-items";

export function useWelfareItems() {
  return useQuery({
    queryKey: ["welfare-items"],
    queryFn: welfareItemsService.list,
  });
}

export function useSizes() {
  return useQuery({
    queryKey: ["sizes"],
    queryFn: welfareItemsService.listSizes,
    staleTime: Infinity,
  });
}

export function useSaveWelfareItem(id?: number) {
  return useMutation<unknown, Error, WelfareItemInput>({
    mutationFn: (input) =>
      id === undefined
        ? welfareItemsService.create(input)
        : welfareItemsService.update(id, {
            nameTh: input.nameTh,
            sortOrder: input.sortOrder,
            isActive: input.isActive,
          }),
  });
}

/** บันทึกราคาหลายไซซ์พร้อมกัน ส่งเฉพาะไซซ์ที่แก้ */
export function useSaveVariants() {
  return useMutation({
    mutationFn: (
      variants: {
        id: number;
        currentPrice: number | null;
        isActive: boolean;
      }[],
    ) =>
      Promise.all(
        variants.map(({ id, ...input }) =>
          welfareItemsService.updateVariant(id, input),
        ),
      ),
  });
}
