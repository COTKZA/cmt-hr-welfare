import { Policy } from '@nestjs/authorization';
import { type AuthUser, hasRole } from '../auth/auth-user.js';

@Policy()
export class SickVisitsPolicy {
  manage(user: AuthUser | null) {
    return hasRole(user, 'admin', 'hr');
  }

  /** สาเหตุการเจ็บป่วยเป็นข้อมูลสุขภาพ ceo ไม่เห็น */
  viewIllnessCause(user: AuthUser | null) {
    return hasRole(user, 'admin', 'hr');
  }
}
