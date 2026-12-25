import { describe, expect, it } from "vitest";
import { activityFrom, compareStats, metaFor, statusFor } from "./github";
import type { RepoStats } from "./github-data";

const stats = (s: Partial<RepoStats>): RepoStats => ({
  stars: 0,
  forks: 0,
  archived: false,
  language: null,
  lastCommit: null,
  commits90d: 0,
  usedBy: [],
  ...s,
});
const now = new Date("2026-11-10T00:00:00Z");

describe("statusFor", () => {
  const recent = stats({ lastCommit: "2026-09-01T00:00:00Z" });
  const stale = stats({ lastCommit: "2026-03-01T00:00:00Z" });

  it("shows an archived repo, or one the frontmatter archives, as archived", () => {
    expect(
      statusFor(
        undefined,
        stats({ archived: true, lastCommit: "2026-11-01T00:00:00Z" }),
        now,
      ),
    ).toBe("archived");
    expect(statusFor("archived", recent, now)).toBe("archived");
  });

  it("parks anything without a commit in six months", () => {
    expect(statusFor(undefined, stale, now)).toBe("parked");
    expect(statusFor("experiment", stale, now)).toBe("parked");
    expect(statusFor(undefined, stats({}), now)).toBe("parked");
  });

  it("shows recent work as active, or as an experiment when marked", () => {
    expect(statusFor(undefined, recent, now)).toBe("active");
    expect(statusFor("experiment", recent, now)).toBe("experiment");
  });

  it("shows a quiet project used by a busy repo as in use", () => {
    const all = {
      "o/busy": recent,
      "o/quiet": stale,
      "o/gone": stats({ archived: true, lastCommit: "2026-10-01T00:00:00Z" }),
    };
    const used = (usedBy: string[]) => stats({ ...stale, usedBy });
    expect(statusFor(undefined, used(["o/busy"]), now, all)).toBe("in-use");
    expect(statusFor(undefined, used(["o/quiet"]), now, all)).toBe("parked");
    expect(statusFor(undefined, used(["o/gone"]), now, all)).toBe("parked");
    expect(statusFor(undefined, used(["o/unknown"]), now, all)).toBe("parked");
    expect(
      statusFor(undefined, stats({ ...recent, usedBy: ["o/busy"] }), now, all),
    ).toBe("active");
  });

  it("shows a quiet project marked in-use as in use, and a busy one as active", () => {
    expect(statusFor("in-use", stale, now)).toBe("in-use");
    expect(statusFor("in-use", stats({}), now)).toBe("in-use");
    expect(statusFor("in-use", recent, now)).toBe("active");
    expect(
      statusFor("in-use", stats({ archived: true, lastCommit: null }), now),
    ).toBe("archived");
  });

  it("forces active or parked from the frontmatter, below archived", () => {
    const all = { "o/busy": recent };
    expect(statusFor("active", stale, now, all)).toBe("active");
    expect(
      statusFor("parked", stats({ ...stale, usedBy: ["o/busy"] }), now, all),
    ).toBe("parked");
    expect(statusFor("parked", recent, now, all)).toBe("parked");
    expect(statusFor("active", stats({ archived: true }), now, all)).toBe(
      "archived",
    );
  });

  it("falls back to the frontmatter without GitHub data", () => {
    expect(statusFor(undefined, undefined, now)).toBe("active");
    expect(statusFor("experiment", undefined, now)).toBe("experiment");
  });
});

describe("compareStats", () => {
  it("puts more recent commits first, then the newest commit", () => {
    const busy = stats({ commits90d: 20 });
    const recent = stats({ lastCommit: "2026-10-01T00:00:00Z" });
    const old = stats({ lastCommit: "2020-01-01T00:00:00Z" });
    expect([old, undefined, recent, busy].sort(compareStats)).toEqual([
      busy,
      recent,
      old,
      undefined,
    ]);
  });
});

describe("metaFor", () => {
  it("joins language and stars from five", () => {
    expect(
      metaFor(
        stats({
          language: "Swift",
          stars: 61,
          lastCommit: "2020-10-28T12:00:00Z",
        }),
      ),
    ).toBe("Swift · 61★");
    expect(metaFor(stats({ language: "Go", stars: 4 }))).toBe("Go");
    expect(metaFor(stats({}))).toBeUndefined();
  });
});

describe("activityFrom", () => {
  const data = {
    "o/private": stats({ lastCommit: new Date().toISOString() }),
    "o/public": stats({ language: "Go", usedBy: ["o/private"] }),
  };
  const { displayStatus, lastCommitAt, repoMeta } = activityFrom(data);

  it("reads a project's activityRepo before its repo, and its dependents", () => {
    expect(displayStatus({ repo: "o/public" })).toBe("in-use");
    expect(repoMeta({ repo: "o/public" })).toBe("Go");
    const both = { repo: "o/public", activityRepo: "o/private" };
    expect(displayStatus(both)).toBe("active");
    expect(lastCommitAt(both)).toBe(data["o/private"].lastCommit);
  });

  it("gives a repo the data doesn't have yet no status but its frontmatter's", () => {
    expect(displayStatus({ repo: "o/new" })).toBeUndefined();
    expect(displayStatus({ repo: "o/new", status: "parked" })).toBe("parked");
    expect(displayStatus({})).toBe("active");
    expect(repoMeta({ repo: "o/new" })).toBeUndefined();
    expect(lastCommitAt({ repo: "o/new" })).toBe("");
  });
});
