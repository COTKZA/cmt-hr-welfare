import { Policy } from '@nestjs/authorization';
import { type AuthUser, hasRole } from '../auth/auth-user.js';

@Policy()
export class FuneralClaimsPolicy {
  manage(user: AuthUser | null) {
    return hasRole(user, 'admin', 'hr');
  }

  viewRates(user: AuthUser | null) {
    return hasRole(user, 'admin', 'hr');
  }

  /** ความสัมพันธ์และอัตราเงินเป็นหน้าตั้งค่า */
  manageRates(user: AuthUser | null) {
    return hasRole(user, 'admin');
  }
}
