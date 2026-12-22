import { fullMonthsBetween, toBuddhistYear, toDbDate, today } from './dates.js';

describe('dates', () => {
  it.each([
    ['2020-01-15', '2020-02-14', 0],
    ['2020-01-15', '2020-02-15', 1],
    ['2020-01-31', '2020-02-29', 0],
    ['2020-01-15', '2026-12-09', 82],
  ])('counts full months from %s to %s', (from, to, months) => {
    expect(fullMonthsBetween(from, to)).toBe(months);
  });

  it('rejects dates that do not exist', () => {
    expect(() => toDbDate('2026-02-30')).toThrow();
  });

  it('uses the Bangkok calendar day', () => {
    expect(today(new Date('2026-12-31T18:00:00Z'))).toBe('2027-01-01');
  });

  it('converts to the Buddhist year', () => {
    expect(toBuddhistYear('2026-12-31')).toBe(2569);
  });
});
