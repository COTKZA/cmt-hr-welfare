import { Policy } from '@nestjs/authorization';
import { type AuthUser, hasRole } from '../auth/auth-user.js';

@Policy()
export class MemosPolicy {
  /** สร้าง แก้ไข ลบ และบันทึกการตอบกลับ */
  write(user: AuthUser | null) {
    return hasRole(user, 'admin', 'hr');
  }

  /** ทบทวนก่อนส่งให้ผู้อนุมัติ */
  review(user: AuthUser | null) {
    return hasRole(user, 'admin', 'hr', 'ceo');
  }

  /** อนุมัติ และอนุมัติปิดเรื่อง */
  approve(user: AuthUser | null) {
    return hasRole(user, 'admin', 'ceo');
  }
}
