import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";

/** หน้าจอพังระหว่างแสดงผล ให้เปิดใหม่ได้แทนหน้าขาว */
const UnexpectedError = () => (
  <main className="mx-auto max-w-xl p-4 pt-16">
    <EmptyState
      message="หน้าจอทำงานผิดพลาด กรุณาเปิดใหม่ ถ้ายังไม่หายกรุณาแจ้งผู้ดูแลระบบ"
      action={
        <Button onClick={() => window.location.assign("/")}>
          เปิดหน้าแรกใหม่
        </Button>
      }
    />
  </main>
);

export default UnexpectedError;
