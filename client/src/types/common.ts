export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface EmployeeSummary {
  id: number;
  code: string;
  name: string;
}

export interface NamedRef {
  id: number;
  nameTh: string;
}

/** ค่ากรองของหน้ารายการ ค่าว่างจะไม่ถูกส่งไป server */
export type ListFilters = Record<string, string | number | undefined>;
