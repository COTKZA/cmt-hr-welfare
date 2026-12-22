/** ชื่อเต็มแบบเดียวกับที่ view ใน SQL ใช้พิมพ์แบบฟอร์ม */
export function employeeName(row: { first_name: string; last_name: string }) {
  return `${row.first_name} ${row.last_name}`;
}

/** ข้อมูลย่อของพนักงานที่แนบไปกับเอกสารทุกประเภท */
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

/** เงื่อนไขค้นหาพนักงานจากชื่อ สกุล หรือรหัส ทุกคำที่พิมพ์ต้องพบ */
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
