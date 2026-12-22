import { Link } from "react-router";
import EmptyState from "@/components/common/EmptyState";
import { buttonClass } from "@/utils/button-class";

const Forbidden = () => (
  <EmptyState
    message="บัญชีของคุณไม่มีสิทธิ์เปิดหน้านี้ ถ้าต้องใช้งานกรุณาติดต่อผู้ดูแลระบบ"
    action={
      <Link to="/" className={buttonClass()}>
        กลับหน้าแรก
      </Link>
    }
  />
);

export default Forbidden;
