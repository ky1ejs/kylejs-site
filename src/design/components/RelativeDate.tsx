import { absoluteDate, fullDate } from "../relative-date";

export interface RelativeDateProps {
  /** An ISO date or timestamp. Only its calendar day (UTC) is used. */
  date: string;
  /** Word before the relative date, e.g. "Posted" → "Posted 3 weeks ago". */
  prefix?: string;
}

/**
 * A date that reads as "3 weeks ago". The HTML holds the absolute date, and an
 * inline script in Base.astro rewrites it before paint, in the reader's time
 * zone, so a static build never freezes "today". The exact day stays in
 * `datetime` and the tooltip.
 */
export function RelativeDate({ date, prefix }: RelativeDateProps) {
  const day = date.slice(0, 10);
  return (
    <time
      dateTime={day}
      title={fullDate(day)}
      data-relative-date={day}
      data-relative-prefix={prefix}
    >
      {absoluteDate(day)}
    </time>
  );
}

export interface MetaLineProps {
  /** Short mono text, e.g. "Swift · 61★". */
  meta?: string;
  /** Date shown relative after `meta`, e.g. a project's last commit. */
  date?: string;
  datePrefix?: string;
}

/** "Swift · 61★ · updated 3 weeks ago". Renders nothing when both are empty. */
export function MetaLine({ meta, date, datePrefix }: MetaLineProps) {
  if (!meta && !date) return null;
  return (
    <span className="ks-meta">
      {meta}
      {meta && date ? " · " : null}
      {date && <RelativeDate date={date} prefix={datePrefix} />}
    </span>
  );
}
