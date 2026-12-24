import type { User, UserInput } from "@/types/auth";
import { api } from "@/lib/api";

export const usersService = {
  list: () => api.get<User[]>("/api/users").then((r) => r.data),

  create: (input: UserInput & { password: string }) =>
    api.post<User>("/api/users", input).then((r) => r.data),

  update: (id: number, input: UserInput) =>
    api.patch<User>(`/api/users/${id}`, input).then((r) => r.data),

  remove: (id: number) => api.delete(`/api/users/${id}`),

  resetPassword: (id: number, password: string) =>
    api.post(`/api/users/${id}/reset-password`, { password }),
};
