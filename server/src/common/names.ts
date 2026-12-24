/** Same format as the SQL views behind the printed forms. */
export function employeeName(row: { first_name: string; last_name: string }) {
  return `${row.first_name} ${row.last_name}`;
}

/** Employee fields embedded in every document. */
export const employeeSummary = {
  select: {
    id: true,
    employee_code: true,
    first_name: true,
    last_name: true,
  },
} as const;

export function toEmployeeSummary(row: {
  id: number;
  employee_code: string;
  first_name: string;
  last_name: string;
}) {
  return { id: row.id, code: row.employee_code, name: employeeName(row) };
}

/** Every search word must match the first name, last name or employee code. */
export function matchEmployee(q: string) {
  return {
    AND: q
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => ({
        OR: [
          { first_name: { contains: word } },
          { last_name: { contains: word } },
          { employee_code: { contains: word } },
        ],
      })),
  };
}
