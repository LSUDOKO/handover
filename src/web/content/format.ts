/** Dates are shown in UTC, so that a day reads the same everywhere. */
const day = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const shortDay = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const month = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });

export const DAY = 86_400_000;

export const longDate = (at: number) => day.format(at);
export const shortDate = (at: number) => shortDay.format(at);
export const monthName = (at: number) => month.format(at);
export const isoDate = (at: number) => new Date(at).toISOString().slice(0, 10);
export const fromIso = (date: string) => Date.parse(`${date}T00:00:00Z`);
export const number = (value: number) => value.toLocaleString("en-GB");

export const count = (n: number, one: string, many = `${one}s`) =>
  `${number(n)} ${n === 1 ? one : many}`;

/** "about 3 months", for spans a reader should feel and not calculate. */
export function span(days: number): string {
  if (days < 60) return count(Math.round(days), "day");
  const months = Math.round(days / 30.44);
  if (months < 24) return `about ${count(months, "month")}`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest === 0
    ? `about ${count(years, "year")}`
    : `about ${count(years, "year")} and ${count(rest, "month")}`;
}
