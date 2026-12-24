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

/** List filters. Empty values are not sent to the server. */
export type ListFilters = Record<string, string | number | undefined>;
