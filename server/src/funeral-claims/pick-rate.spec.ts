import { pickRate } from './pick-rate.js';

const rate = (
  amount: number,
  [min_service_months, max_service_months]: [number, number | null],
  [min_level, max_level]: [number, number] | [null, null] = [null, null],
  company_id: number | null = null,
) => ({
  amount,
  min_service_months,
  max_service_months,
  min_level,
  max_level,
  company_id,
});
const target = { companyId: 1, level: 11, serviceMonths: 40 };

describe('pickRate', () => {
  it('starts a new rate on the first month of its range', () => {
    const rates = [
      rate(1000, [0, 36]),
      rate(2000, [36, 60]),
      rate(3000, [60, null]),
    ];
    const amounts = [0, 35, 36, 59, 60, 400].map(
      (serviceMonths) => pickRate(rates, { ...target, serviceMonths })?.amount,
    );
    expect(amounts).toEqual([1000, 1000, 2000, 2000, 3000, 3000]);
  });

  it('matches the level, and nothing when the employee has none', () => {
    const rates = [
      rate(1000, [0, null], [10, 12]),
      rate(3000, [0, null], [4, 7]),
    ];
    const amounts = [12, 10, 7, 4, 99, null].map(
      (level) => pickRate(rates, { ...target, level })?.amount,
    );
    expect(amounts).toEqual([1000, 1000, 3000, 3000, undefined, undefined]);
  });

  it('never falls back to the general rate when the company has its own', () => {
    const rates = [rate(5000, [0, null]), rate(1000, [0, null], [10, 12], 6)];
    expect(pickRate(rates, { ...target, companyId: 6 })?.amount).toBe(1000);
    expect(pickRate(rates, { ...target, companyId: 6, level: 5 })).toBeNull();
    expect(pickRate(rates, target)?.amount).toBe(5000);
  });
});
