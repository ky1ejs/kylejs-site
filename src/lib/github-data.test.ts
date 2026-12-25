import { describe, expect, it, vi } from "vitest";
import { checkGithubData, downloadGithubData } from "./github-data";

const entry = {
  stars: 1,
  forks: 0,
  archived: false,
  language: "Go",
  lastCommit: "2026-12-20T00:00:00Z",
  commits90d: 3,
  usedBy: ["o/other"],
};
const good = { "o/repo": entry };

describe("checkGithubData", () => {
  it("accepts a good file, including a repo with no language or commits", () => {
    expect(checkGithubData(good)).toBe(good);
    const bare = { "o/repo": { ...entry, language: null, lastCommit: null } };
    expect(checkGithubData(bare)).toBe(bare);
  });

  it("refuses anything that would blank or change what the pages show", () => {
    expect(() => checkGithubData({})).toThrow("no repos");
    expect(() => checkGithubData([entry])).toThrow("not an object");
    expect(() => checkGithubData({ "o/repo": null })).toThrow("o/repo");
    for (const [key, value] of [
      ["stars", undefined],
      ["archived", "false"],
      ["lastCommit", "yesterday-ish"],
      ["commits90d", -1],
      ["usedBy", undefined],
    ] as const) {
      expect(() =>
        checkGithubData({ "o/repo": { ...entry, [key]: value } }),
      ).toThrow(`bad \`${key}\``);
    }
  });
});

describe("downloadGithubData", () => {
  /** Answers with each response in turn, repeating the last. */
  const answering = (...responses: (() => Response)[]) => {
    const fetch = vi.fn(async () =>
      (responses.length > 1 ? responses.shift()! : responses[0])(),
    );
    return { fetch, retryDelayMs: 0 };
  };
  const ok = () => Response.json(good);
  const status = (code: number) => () => new Response("", { status: code });

  it("retries a gap, an error and a malformed file before giving up", async () => {
    const options = answering(
      status(404),
      status(503),
      () => Response.json({}),
      ok,
    );
    expect(await downloadGithubData(options)).toEqual(good);
    expect(options.fetch).toHaveBeenCalledTimes(4);
  });

  it("throws when GitHub stays unreachable or the file stays malformed", async () => {
    await expect(downloadGithubData(answering(status(503)))).rejects.toThrow(
      "Can't get GitHub data",
    );
    await expect(
      downloadGithubData(answering(() => Response.json({ "o/repo": {} }))),
    ).rejects.toThrow("Can't get GitHub data");
    await expect(
      downloadGithubData(
        answering(() => {
          throw new TypeError("fetch failed");
        }),
      ),
    ).rejects.toThrow("Can't get GitHub data");
  });

  it("resolves to undefined when nothing is published", async () => {
    expect(await downloadGithubData(answering(status(404)))).toBeUndefined();
  });
});
