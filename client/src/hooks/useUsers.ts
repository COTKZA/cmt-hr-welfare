import { useMutation, useQuery } from "@tanstack/react-query";
import { usersService } from "@/services/users.service";
import type { UserInput } from "@/types/auth";

export function useUsers() {
  return useQuery({ queryKey: ["users"], queryFn: usersService.list });
}

/** Without an ID, creates a user, which requires a password. */
export function useSaveUser(id?: number) {
  return useMutation({
    mutationFn: ({ password, ...input }: UserInput & { password: string }) =>
      id === undefined
        ? usersService.create({ ...input, password })
        : usersService.update(id, input),
  });
}

export function useDeleteUser() {
  return useMutation({
    mutationFn: usersService.remove,
    meta: { success: "ลบเรียบร้อยแล้ว" },
  });
}

export function useResetPassword(id: number) {
  return useMutation({
    mutationFn: (password: string) => usersService.resetPassword(id, password),
    meta: { success: "ตั้งรหัสผ่านใหม่แล้ว" },
  });
}
