/** API dates are 'YYYY-MM-DD' in the Common Era; the UI shows the Buddhist Era. */
const timeZone = "Asia/Bangkok";

const shortDate = new Intl.DateTimeFormat("th-TH-u-ca-buddhist", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone,
});
const longDate = new Intl.DateTimeFormat("th-TH-u-ca-buddhist", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone,
});
const time = new Intl.DateTimeFormat("th-TH", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone,
});
const isoDate = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone,
});

function format(formatter: Intl.DateTimeFormat, date: Date) {
  // Some platforms prefix the year with "พ.ศ."; strip it for consistent output.
  return formatter
    .formatToParts(date)
    .filter((part) => part.type !== "era")
    .map((part) => part.value.replace(/พ\.ศ\.\s*/, ""))
    .join("")
    .trim()
    .replace(/\s+/g, " "); // Non-breaking spaces keep the date on one line.
}

const parse = (value: string) =>
  new Date(value.length === 10 ? `${value}T00:00:00+07:00` : value);

/** 22 ธ.ค. 2569 */
export function formatDate(value: string | null | undefined): string {
  return value ? format(shortDate, parse(value)) : "-";
}

/** 22 ธันวาคม 2569 */
export function formatLongDate(value: string | null | undefined): string {
  return value ? format(longDate, parse(value)) : "";
}

export function formatDateTime(value: string | null | undefined): string {
  return value ? `${formatDate(value)} ${formatTime(value)} น.` : "-";
}

export function formatTime(value: string): string {
  return time.format(parse(value));
}

export function today(): string {
  return isoDate.format(new Date());
}

export function currentYearBe(): number {
  return Number(today().slice(0, 4)) + 543;
}

/** `datetime-local` values are always in Thai local time. */
export function toDateTimeInput(value: string | null): string {
  if (!value) return "";
  return `${isoDate.format(new Date(value))}T${formatTime(value)}`;
}

export function fromDateTimeInput(value: string): string | null {
  return value ? new Date(`${value}:00+07:00`).toISOString() : null;
}

/** 82 → "6 ปี 10 เดือน" */
export function formatMonths(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return `${rest} เดือน`;
  return rest === 0 ? `${years} ปี` : `${years} ปี ${rest} เดือน`;
}
