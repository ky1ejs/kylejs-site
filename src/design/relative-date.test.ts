import { describe, expect, it } from "vitest";
import { absoluteDate, fullDate, relativeDateText } from "./relative-date";
import { relativeDateScript } from "../lib/relative-date-script";

// Local noon, so the reader's time zone doesn't move the day
const now = new Date(2026, 11, 19, 12);

describe("relativeDateText", () => {
  it.each([
    ["2026-12-19", "today"],
    ["2026-12-25", "today"],
    ["2026-12-18", "yesterday"],
    ["2026-12-13", "6 days ago"],
    ["2026-12-12", "a week ago"],
    ["2026-11-20", "4 weeks ago"],
    ["2026-11-19", "a month ago"],
    ["2026-09-30", "2 months ago"],
    ["2025-12-20", "11 months ago"],
    ["2025-12-19", "a year ago"],
    ["2023-07-22", "3 years ago"],
  ])("%s is %s", (day, text) => {
    expect(relativeDateText(day, now)).toBe(text);
  });

  it("works from the source the inline script inlines", () => {
    const fromSource = new Function(
      `return (${relativeDateText.toString()})`,
    )() as typeof relativeDateText;
    expect(fromSource("2026-11-28", now)).toBe("3 weeks ago");
    expect(relativeDateScript).toContain(relativeDateText.toString());
  });
});

describe("absolute dates", () => {
  it("formats the calendar day, whatever the time zone", () => {
    expect(absoluteDate("2026-03-01")).toBe("1st of March, 2026");
    expect(absoluteDate("2026-11-22")).toBe("22nd of November, 2026");
    expect(fullDate("2026-03-01")).toBe("Sunday, March 1, 2026");
  });
});
