import { useSearchParams } from "react-router";

/** Keeps filters and page number in the URL so Back restores them. */
export function useUrlFilters<K extends string>(
  keys: readonly K[],
  defaults: Partial<Record<K, string>> = {},
) {
  const [params, setParams] = useSearchParams();
  const values = Object.fromEntries(
    keys.map((key) => [key, params.get(key) ?? defaults[key] ?? ""]),
  ) as Record<K, string>;
  const page = Math.max(1, Number(params.get("page")) || 1);

  /**
   * Changing a filter returns to page 1, unless it does not affect the list
   * (e.g. an open modal).
   */
  const setFilter = (key: K, value: string, { keepPage = false } = {}) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value === (defaults[key] ?? "")) next.delete(key);
        else next.set(key, value);
        if (!keepPage) next.delete("page");
        return next;
      },
      { replace: true },
    );

  const setPage = (value: number) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.set("page", String(value));
      return next;
    });

  const filtered = keys.some((key) => values[key] !== (defaults[key] ?? ""));

  const clearFilters = () =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const key of keys) next.delete(key);
        next.delete("page");
        return next;
      },
      { replace: true },
    );

  return { values, page, filtered, setFilter, setPage, clearFilters };
}
