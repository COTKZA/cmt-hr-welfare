import { useMutation, useQuery } from "@tanstack/react-query";
import { formRevisionsService } from "@/services/form-revisions.service";

export function useFormRevisions() {
  return useQuery({
    queryKey: ["form-revisions"],
    queryFn: formRevisionsService.list,
  });
}

export function useCreateFormRevision() {
  return useMutation({ mutationFn: formRevisionsService.create });
}
