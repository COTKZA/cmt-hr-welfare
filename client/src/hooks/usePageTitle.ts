import { useMatches } from "react-router";

/** Title defined in routes.tsx. */
export function usePageTitle(): string {
  const handle = useMatches().at(-1)?.handle as { title?: string } | undefined;
  return handle?.title ?? "";
}
