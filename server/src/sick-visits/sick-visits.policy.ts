import { Policy } from '@nestjs/authorization';
import { type AuthUser, hasRole } from '../auth/auth-user.js';

@Policy()
export class SickVisitsPolicy {
  manage(user: AuthUser | null) {
    return hasRole(user, 'admin', 'hr');
  }

  /** Illness causes are health data and are hidden from executives. */
  viewIllnessCause(user: AuthUser | null) {
    return hasRole(user, 'admin', 'hr');
  }
}
