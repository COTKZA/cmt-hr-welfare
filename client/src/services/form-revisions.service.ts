import type { FormRevision, FormRevisionInput } from "@/types/form-revisions";
import { api } from "./client";

export const formRevisionsService = {
  list: () =>
    api.get<FormRevision[]>("/api/form-revisions").then((r) => r.data),

  create: (input: FormRevisionInput) => api.post("/api/form-revisions", input),
};
