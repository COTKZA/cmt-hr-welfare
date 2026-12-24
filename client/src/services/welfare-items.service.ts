import type {
  Size,
  WelfareItem,
  WelfareItemInput,
} from "@/types/welfare-items";
import { api } from "@/lib/api";

export const welfareItemsService = {
  list: () => api.get<WelfareItem[]>("/api/welfare-items").then((r) => r.data),

  listSizes: () => api.get<Size[]>("/api/sizes").then((r) => r.data),

  create: (input: WelfareItemInput) => api.post("/api/welfare-items", input),

  update: (
    id: number,
    input: Pick<WelfareItemInput, "nameTh" | "sortOrder" | "isActive">,
  ) => api.patch(`/api/welfare-items/${id}`, input),

  updateVariant: (
    id: number,
    input: { currentPrice: number | null; isActive: boolean },
  ) => api.patch(`/api/item-variants/${id}`, input),
};
