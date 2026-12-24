import { Policy } from '@nestjs/authorization';
import { type AuthUser, hasRole } from '../auth/auth-user.js';

@Policy()
export class UniformSurveysPolicy {
  manage(user: AuthUser | null) {
    return hasRole(user, 'admin', 'hr');
  }
}
