import type { Role } from "@/types/auth";

/**
 * Only hides menus and buttons; the server enforces access in `*.policy.ts`.
 * Keep both in sync.
 */
const rules = {
  manageWelfare: ["admin", "hr"],
  approveMemo: ["admin", "ceo"],
  viewSettings: ["admin", "hr"],
  manageSettings: ["admin"],
  manageUsers: ["admin"],
} satisfies Record<string, Role[]>;

export type Permission = keyof typeof rules;

export function can(role: Role, permission: Permission): boolean {
  return (rules[permission] as Role[]).includes(role);
}
