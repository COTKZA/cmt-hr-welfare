import { MutationCache, QueryClient } from "@tanstack/react-query";
import { isClientError } from "@/lib/api";
import { showToast } from "@/utils/toast";

declare module "@tanstack/react-query" {
  interface Register {
    /** ข้อความเมื่อบันทึกสำเร็จ false = ไม่ต้องแจ้ง */
    mutationMeta: { success?: string | false };
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 4xx ลองใหม่ก็ได้ผลเดิม
      retry: (failures, error) => !isClientError(error) && failures < 2,
    },
  },
  // เอกสารหนึ่งกระทบหลายหน้า (รายการ Dashboard ประวัติพนักงาน) จึงดึงใหม่ทุกหน้าที่เปิดอยู่
  mutationCache: new MutationCache({
    onSuccess: (_data, _input, _context, mutation) => {
      const message = mutation.meta?.success ?? "บันทึกเรียบร้อยแล้ว";
      if (message) showToast(message);
      void queryClient.invalidateQueries();
    },
  }),
});
