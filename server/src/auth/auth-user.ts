import type { SessionRecord } from '@nestjs/authentication';
import type { users, users_role } from '../generated/prisma/client.js';

/** The signed-in user, reloaded on every request and without the password hash. */
export interface AuthUser {
  id: number;
  username: string;
  fullName: string;
  role: users_role;
}

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: AuthUser;
    session: SessionRecord;
    sessionExtra: { user: AuthUser };
  }
}

export function toAuthUser(
  row: Pick<users, 'id' | 'username' | 'full_name' | 'role'>,
): AuthUser {
  return {
    id: row.id,
    username: row.username,
    fullName: row.full_name,
    role: row.role,
  };
}

export function hasRole(user: AuthUser | null, ...roles: users_role[]) {
  return user !== null && roles.includes(user.role);
}
