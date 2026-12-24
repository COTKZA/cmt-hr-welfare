export type Role = "admin" | "hr" | "ceo";

export interface User {
  id: number;
  username: string;
  fullName: string;
  role: Role;
}

export interface SignInInput {
  username: string;
  password: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface UserInput {
  username: string;
  fullName: string;
  role: Role;
}
