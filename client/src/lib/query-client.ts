import { MutationCache, QueryClient } from "@tanstack/react-query";
import { isClientError } from "@/lib/api";
import { showToast } from "@/utils/toast";

declare module "@tanstack/react-query" {
  interface Register {
    /** Success toast message; `false` disables it. */
    mutationMeta: { success?: string | false };
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Client errors fail the same way on retry.
      retry: (failures, error) => !isClientError(error) && failures < 2,
    },
  },
  // A document affects several views (lists, dashboard, history), so refetch every active query.
  mutationCache: new MutationCache({
    onSuccess: (_data, _input, _context, mutation) => {
      const message = mutation.meta?.success ?? "บันทึกเรียบร้อยแล้ว";
      if (message) showToast(message);
      void queryClient.invalidateQueries();
    },
  }),
});
