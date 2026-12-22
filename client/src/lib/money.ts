const baht = new Intl.NumberFormat("th-TH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const integer = new Intl.NumberFormat("th-TH");

export function formatMoney(value: number | null | undefined): string {
  return value === null || value === undefined ? "-" : baht.format(value);
}

export function formatNumber(value: number): string {
  return integer.format(value);
}
