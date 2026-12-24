import { Policy } from '@nestjs/authorization';
import { type AuthUser, hasRole } from '../auth/auth-user.js';

@Policy()
export class MemosPolicy {
  /** Create, edit, delete and record responses. */
  write(user: AuthUser | null) {
    return hasRole(user, 'admin', 'hr');
  }

  /** Review before final approval. */
  review(user: AuthUser | null) {
    return hasRole(user, 'admin', 'hr', 'ceo');
  }

  /** Approve memos and close responses. */
  approve(user: AuthUser | null) {
    return hasRole(user, 'admin', 'ceo');
  }
}
