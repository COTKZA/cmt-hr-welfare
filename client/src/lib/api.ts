import axios, { AxiosError } from "axios";
import type { ListFilters } from "@/types/common";

const baseURL: string | undefined = import.meta.env.VITE_API_URL;
if (!baseURL) {
  throw new Error("ไม่พบ VITE_API_URL ให้คัดลอก .env.example เป็น .env");
}

/** Shared HTTP client. Paths in `*.service.ts` include the `/api` prefix. */
export const api = axios.create({
  baseURL,
  withCredentials: true,
});

let handleUnauthorized = () => {};

/** Called when the session expires, on a 401 from any request. */
export function onUnauthorized(handler: () => void) {
  handleUnauthorized = handler;
}

api.interceptors.response.use(undefined, (error: unknown) => {
  if (
    error instanceof AxiosError &&
    error.response?.status === 401 &&
    !error.config?.url?.startsWith("/api/auth/")
  ) {
    handleUnauthorized();
  }
  return Promise.reject(error);
});

/** Drops empty filters. */
export function toParams(filters: ListFilters) {
  return Object.fromEntries(
    Object.entries(filters).filter(
      ([, value]) => value !== undefined && value !== "",
    ),
  );
}

export function isClientError(error: unknown) {
  const status = error instanceof AxiosError ? error.response?.status : 0;
  return status !== undefined && status >= 400 && status < 500;
}

/** Converts an error to a user-facing message. */
export function errorMessage(error: unknown): string {
  if (!(error instanceof AxiosError)) return "เกิดข้อผิดพลาด กรุณาลองใหม่";
  if (!error.response) return "ติดต่อ server ไม่ได้ กรุณาตรวจสอบเครือข่าย";
  const { status, data } = error.response;
  if (status === 429) return "ลองหลายครั้งเกินไป กรุณารอ 1 นาทีแล้วลองใหม่";
  if (status === 403) return "คุณไม่มีสิทธิ์ทำรายการนี้";
  // Array messages come from validation and are written for developers.
  if (Array.isArray(data?.message)) {
    return "ข้อมูลไม่ครบหรือไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง";
  }
  if (status < 500 && typeof data?.message === "string") return data.message;
  return "เกิดข้อผิดพลาดที่ server กรุณาลองใหม่";
}
