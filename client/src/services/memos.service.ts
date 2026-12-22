import type { ListFilters, Page } from "@/types/common";
import type {
  Memo,
  MemoCreateInput,
  MemoListItem,
  MemoPrint,
  MemoResponseInput,
  MemoUpdateInput,
} from "@/types/memos";
import { api, toParams } from "@/lib/api";

export const memosService = {
  list: (filters: ListFilters) =>
    api
      .get<Page<MemoListItem>>("/api/memos", { params: toParams(filters) })
      .then((r) => r.data),

  get: (id: number) => api.get<Memo>(`/api/memos/${id}`).then((r) => r.data),

  create: (input: MemoCreateInput) =>
    api.post<Memo>("/api/memos", input).then((r) => r.data),

  update: (id: number, input: MemoUpdateInput) =>
    api.patch<Memo>(`/api/memos/${id}`, input).then((r) => r.data),

  remove: (id: number) => api.delete(`/api/memos/${id}`),

  review: (id: number) => api.post(`/api/memos/${id}/review`),

  approve: (id: number) => api.post(`/api/memos/${id}/approve`),

  addResponse: (id: number, input: MemoResponseInput) =>
    api.post(`/api/memos/${id}/responses`, input),

  updateResponse: (id: number, responseId: number, input: MemoResponseInput) =>
    api.patch(`/api/memos/${id}/responses/${responseId}`, input),

  closeResponse: (id: number, responseId: number, positionId: number | null) =>
    api.post(`/api/memos/${id}/responses/${responseId}/close`, { positionId }),

  print: (id: number) =>
    api.get<MemoPrint>(`/api/memos/${id}/print`).then((r) => r.data),
};
