import { CircleAlert } from "lucide-react";
import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";

/** Fallback for render errors instead of a blank page. */
const UnexpectedError = () => (
  <main className="mx-auto max-w-xl p-4 pt-16">
    <EmptyState
      icon={CircleAlert}
      title="หน้าจอทำงานผิดพลาด"
      message="กรุณาเปิดใหม่ ถ้ายังไม่หายกรุณาแจ้งผู้ดูแลระบบ"
      action={
        <Button onClick={() => window.location.assign("/")}>
          เปิดหน้าแรกใหม่
        </Button>
      }
    />
  </main>
);

export default UnexpectedError;
