interface RateRange {
  company_id: number | null;
  min_level: number | null;
  max_level: number | null;
  min_service_months: number;
  max_service_months: number | null;
}

interface Target {
  companyId: number;
  level: number | null;
  serviceMonths: number;
}

/**
 * เลือกอัตราของความสัมพันธ์เดียวกันที่ใช้อยู่ ณ วันที่เสียชีวิต
 * ถ้าบริษัทของพนักงานมีอัตราของตัวเอง จะไม่ใช้อัตราทั่วไป (company_id = null)
 */
export function pickRate<T extends RateRange>(
  rates: T[],
  { companyId, level, serviceMonths }: Target,
): T | null {
  const own = rates.filter((rate) => rate.company_id === companyId);
  const candidates =
    own.length > 0 ? own : rates.filter((rate) => rate.company_id === null);
  return (
    candidates.find(
      (rate) =>
        serviceMonths >= rate.min_service_months &&
        (rate.max_service_months === null ||
          serviceMonths < rate.max_service_months) &&
        (rate.min_level === null ||
          rate.max_level === null ||
          (level !== null &&
            level >= rate.min_level &&
            level <= rate.max_level)),
    ) ?? null
  );
}
