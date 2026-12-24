import { SearchX } from "lucide-react";
import { Link } from "react-router";
import EmptyState from "@/components/common/EmptyState";
import { buttonClass } from "@/utils/button-class";

const NotFound = () => (
  <EmptyState
    icon={SearchX}
    title="ไม่พบหน้าที่เปิด"
    message="ลิงก์อาจไม่ถูกต้องหรือรายการถูกลบไปแล้ว"
    action={
      <Link to="/" className={buttonClass()}>
        กลับหน้าแรก
      </Link>
    }
  />
);

export default NotFound;
