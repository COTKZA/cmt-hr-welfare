import { LockKeyhole } from "lucide-react";
import { Link } from "react-router";
import EmptyState from "@/components/common/EmptyState";
import { buttonClass } from "@/utils/button-class";

const Forbidden = () => (
  <EmptyState
    icon={LockKeyhole}
    title="ไม่มีสิทธิ์เปิดหน้านี้"
    message="ถ้าต้องใช้งานหน้านี้ กรุณาติดต่อผู้ดูแลระบบ"
    action={
      <Link to="/" className={buttonClass()}>
        กลับหน้าแรก
      </Link>
    }
  />
);

export default Forbidden;
