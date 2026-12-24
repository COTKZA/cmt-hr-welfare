import { Policy } from '@nestjs/authorization';
import { type AuthUser, hasRole } from '../auth/auth-user.js';

@Policy()
export class EmployeesPolicy {
  manage(user: AuthUser | null) {
    return hasRole(user, 'admin', 'hr');
  }
}
