import { AxiosError } from "axios";
import type { ChangePasswordInput, SignInInput, User } from "@/types/auth";
import { api } from "@/lib/api";

export const authService = {
  signIn: (input: SignInInput) =>
    api.post<User>("/api/auth/sign-in", input).then((r) => r.data),

  signOut: () => api.post("/api/auth/sign-out"),

  /** `null` when signed out. */
  me: async (): Promise<User | null> => {
    try {
      return (await api.get<User>("/api/auth/me")).data;
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 401) {
        return null;
      }
      throw error;
    }
  },

  changePassword: (input: ChangePasswordInput) =>
    api.patch("/api/auth/password", input),
};
