import { useMutation, useQuery } from "@tanstack/react-query";
import { can, type Permission } from "@/utils/permissions";
import { queryClient } from "@/lib/query-client";
import { authService } from "@/services/auth.service";

const meKey = ["me"];

export function useMe() {
  return useQuery({
    queryKey: meKey,
    queryFn: authService.me,
    staleTime: 60_000,
  });
}

/** ใช้ได้เฉพาะในหน้าที่ผ่าน RequireRole มาแล้ว */
export function useCan() {
  const { data: user } = useMe();
  return (permission: Permission) => !!user && can(user.role, permission);
}

export function useSignIn() {
  return useMutation({
    mutationFn: authService.signIn,
    meta: { success: false },
    onSuccess: (user) => queryClient.setQueryData(meKey, user),
  });
}

export function useSignOut() {
  return useMutation({
    mutationFn: authService.signOut,
    meta: { success: false },
    onSuccess: signOutLocally,
  });
}

/** ล้างข้อมูลของผู้ใช้เดิมออกจากเครื่อง RequireRole จะพาไปหน้า login */
export function signOutLocally() {
  queryClient.removeQueries({
    predicate: ({ queryKey }) => queryKey[0] !== "me",
  });
  queryClient.setQueryData(meKey, null);
}

export function useChangePassword() {
  return useMutation({
    mutationFn: authService.changePassword,
    meta: { success: "เปลี่ยนรหัสผ่านแล้ว" },
  });
}
