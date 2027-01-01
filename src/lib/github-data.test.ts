import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** Answers with each response in turn, repeating the last. */
  const answering = (...responses: (() => Response)[]) => {
    const fetch = vi.fn<(url: unknown) => Promise<Response>>(async () =>
      (responses.length > 1 ? responses.shift()! : responses[0])(),
    );
    return { fetch, retryDelayMs: 0 };
  };
  const isSeed = (url: unknown) =>
    String(url).startsWith("https://raw.githubusercontent.com/");
  const triedSeed = ({ fetch }: ReturnType<typeof answering>) =>
    fetch.mock.calls.some(([url]) => isSeed(url));
  const ok = () => Response.json(good);
  const status = (code: number) => () => new Response("", { status: code });

  it("retries a gap, an error and a malformed file before giving up", async () => {
    const options = answering(
      status(404),
      status(503),
      () => Response.json({}),
      ok,
    );
    expect(await downloadGithubData(options)).toEqual({
      data: good,
      published: true,
    });
    expect(options.fetch).toHaveBeenCalledTimes(4);
    expect(console.warn).not.toHaveBeenCalled();
  });

  it("throws, without trying the seed, when GitHub stays unreachable or the file stays malformed", async () => {
    const unreachable = answering(status(503));
    await expect(downloadGithubData(unreachable)).rejects.toThrow(
      "Can't get GitHub data",
    );
    expect(triedSeed(unreachable)).toBe(false);
    // One 404 among other failures doesn't mean there is no file
    const flaky = answering(status(503), status(503), status(404));
    await expect(downloadGithubData(flaky)).rejects.toThrow(
      "Can't get GitHub data",
    );
    expect(triedSeed(flaky)).toBe(false);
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

  it("uses the last committed copy, with a warning, when nothing is published", async () => {
    const fetch = vi.fn(async (url: unknown) =>
      isSeed(url) ? ok() : status(404)(),
    );
    expect(await downloadGithubData({ fetch, retryDelayMs: 0 })).toEqual({
      data: good,
      published: false,
    });
    expect(console.warn).toHaveBeenCalledOnce();
  });

  it("refuses the last committed copy once it is too old to use", async () => {
    const options = answering(status(404));
    await expect(
      downloadGithubData({ ...options, seedUntil: new Date(0) }),
    ).rejects.toThrow("No GitHub data is published");
    expect(triedSeed(options)).toBe(false);
  });

  it("throws when the last committed copy is gone too", async () => {
    await expect(downloadGithubData(answering(status(404)))).rejects.toThrow(
      "No GitHub data at",
    );
  });
});
