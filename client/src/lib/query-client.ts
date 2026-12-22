import { MutationCache, QueryClient } from "@tanstack/react-query";
import { isClientError } from "@/services/client";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 4xx ลองใหม่ก็ได้ผลเดิม
      retry: (failures, error) => !isClientError(error) && failures < 2,
    },
  },
  // เอกสารหนึ่งกระทบหลายหน้า (รายการ Dashboard ประวัติพนักงาน) จึงดึงใหม่ทุกหน้าที่เปิดอยู่
  mutationCache: new MutationCache({
    onSuccess: () => {
      void queryClient.invalidateQueries();
    },
  }),
});
