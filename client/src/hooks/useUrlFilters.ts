import { useSearchParams } from "react-router";

/** เก็บตัวกรองและเลขหน้าใน URL กด Back แล้วกลับมาที่เดิม */
export function useUrlFilters<K extends string>(
  keys: readonly K[],
  defaults: Partial<Record<K, string>> = {},
) {
  const [params, setParams] = useSearchParams();
  const values = Object.fromEntries(
    keys.map((key) => [key, params.get(key) ?? defaults[key] ?? ""]),
  ) as Record<K, string>;
  const page = Math.max(1, Number(params.get("page")) || 1);

  /** เปลี่ยนตัวกรองแล้วกลับไปหน้า 1 ยกเว้นค่าที่ไม่กระทบรายการ เช่น popup ที่เปิดอยู่ */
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

  /** มีตัวกรองที่ต่างจากค่าเริ่มต้นอยู่หรือไม่ */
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
