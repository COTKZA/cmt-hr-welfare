import { CircleCheck } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import { dismissToast, getToast, subscribeToast } from "@/utils/toast";

/** ข้อความแจ้งว่าบันทึกสำเร็จ หายเองใน 4 วินาที */
export default function Toaster() {
  const toast = useSyncExternalStore(subscribeToast, getToast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(dismissToast, 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-50 flex justify-center md:inset-x-auto md:right-8 md:bottom-8"
    >
      {toast && (
        <p
          key={toast.id}
          className="flex animate-toast items-center gap-2 rounded-control bg-navy-dark px-4 py-3 font-medium text-white shadow-float"
        >
          <CircleCheck size={20} aria-hidden className="text-brass" />
          {toast.message}
        </p>
      )}
    </div>
  );
}
