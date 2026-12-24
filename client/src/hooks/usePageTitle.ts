import { useMatches } from "react-router";

/** ชื่อหน้าที่กำหนดไว้ใน routes.tsx */
export function usePageTitle(): string {
  const handle = useMatches().at(-1)?.handle as { title?: string } | undefined;
  return handle?.title ?? "";
}
