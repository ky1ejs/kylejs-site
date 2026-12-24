import { describe, expect, it } from "vitest";
import calculateReadingTime from "./reading-time";

const words = (count: number) => Array.from({ length: count }, () => "word").join(" ");

describe("calculateReadingTime", () => {
  it("rounds up at 200 words a minute", () => {
    expect(calculateReadingTime(words(201))).toBe("~2 min read");
  });

  it("leaves inline SVG out of the count", () => {
    const chart = `<svg viewBox="0 0 10 10" role="img" aria-label="${words(400)}">\n<text x="1" y="1">${words(400)}</text></svg>`;
    expect(calculateReadingTime(`${words(150)}\n\n${chart}\n\n${words(100)}`)).toBe("~2 min read");
  });

  it("leaves footnote definitions out of the count", () => {
    expect(calculateReadingTime(`${words(150)}\n\n[^ref]: ${words(400)}`)).toBe("~1 min read");
  });
});
