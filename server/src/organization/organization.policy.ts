import { Policy } from '@nestjs/authorization';
import { type AuthUser, hasRole } from '../auth/auth-user.js';

@Policy()
export class OrganizationPolicy {
  manage(user: AuthUser | null) {
    return hasRole(user, 'admin');
  }
}
