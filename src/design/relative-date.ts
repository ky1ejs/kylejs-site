/**
 * "3 weeks ago" for a calendar day ("2026-11-28"), counted in the reader's
 * own time zone from `now`.
 *
 * Self-contained on purpose: Base.astro inlines this function's source into a
 * classic script that rewrites every `[data-relative-date]` before paint, so
 * it can't use imports or anything outside its own body.
 */
export function relativeDateText(day: string, now: Date): string {
  const [year, month, date] = day.split("-").map(Number);
  const then = new Date(year, month - 1, date);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // Round, as a day across a DST change is 23 or 25 hours
  const days = Math.round((today.getTime() - then.getTime()) / 86_400_000);
  const ago = (n: number, unit: string) =>
    n === 1 ? `a ${unit} ago` : `${n} ${unit}s ago`;

  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  // Whole calendar months, so the 3rd to the 3rd is "a month ago"
  const months =
    (today.getFullYear() - then.getFullYear()) * 12 +
    today.getMonth() -
    then.getMonth() -
    (today.getDate() < then.getDate() ? 1 : 0);
  if (months < 1) return ago(Math.floor(days / 7), "week");
  if (months < 12) return ago(months, "month");
  return ago(Math.floor(months / 12), "year");
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/** "1st of March, 2026": the text before the relative date replaces it, and without scripts. */
export function absoluteDate(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  const month = d.toLocaleString("en-US", { month: "long", timeZone: "UTC" });
  return `${ordinal(d.getUTCDate())} of ${month}, ${d.getUTCFullYear()}`;
}

/** "Sunday, March 1, 2026", for the tooltip. */
export function fullDate(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
