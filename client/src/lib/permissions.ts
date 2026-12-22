import type { Role } from "@/types/auth";

/**
 * ใช้ซ่อนเมนูและปุ่มเท่านั้น server ตรวจสิทธิ์จริงใน *.policy.ts
 * ถ้าแก้ที่นี่ต้องแก้ที่ server ด้วย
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
