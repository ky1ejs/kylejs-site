import console from "node:console";
import { describe, expect, it, vi } from "vitest";
import { collectGithubData } from "./github-data.mjs";

const now = new Date("2026-12-24T12:00:00Z");
const APP = "o/app";
const ACTION = "o/action";

/** Published data in which the private app uses the quiet action. */
const previous = {
  [ACTION]: {
    stars: 1,
    forks: 0,
    archived: false,
    language: "TypeScript",
    lastCommit: "2025-08-17T00:00:00Z",
    commits90d: 0,
    usedBy: [APP],
  },
  [APP]: {
    stars: 0,
    forks: 0,
    archived: false,
    language: "Swift",
    lastCommit: "2026-12-20T00:00:00Z",
    commits90d: 1,
    usedBy: [],
  },
};

const commit = (committedDate, login = "kyle") => ({
  committedDate,
  author: { name: login, user: { login } },
});
const repo = (entry, overrides) => ({
  stargazerCount: entry.stars,
  forkCount: entry.forks,
  isArchived: entry.archived,
  isEmpty: false,
  primaryLanguage: { name: entry.language },
  defaultBranchRef: {
    target: { history: { nodes: [commit(entry.lastCommit)] } },
  },
  ...overrides,
});

const json = (body, status = 200) => globalThis.Response.json(body, { status });

/** GitHub answering as `previous` says, except where overridden. */
function collect({ app, action, errors, graphql, sbom, published = previous }) {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const fetch = async (url) => {
    if (url.endsWith("/graphql")) {
      return (
        graphql ??
        json({
          data: {
            r0: action ?? repo(previous[ACTION]),
            r1: app === undefined ? repo(previous[APP]) : app,
          },
          errors,
        })
      );
    }
    if (!url.includes(APP)) return json({}, 404);
    return (
      sbom ??
      json({
        sbom: {
          packages: [
            {
              externalRefs: [
                { referenceLocator: "pkg:githubactions/O/Action/sub@v1" },
              ],
            },
          ],
        },
      })
    );
  };
  return collectGithubData({
    repos: [ACTION, APP],
    token: "t",
    previous: published,
    fetch,
    now,
  });
}
const withoutApp = { [ACTION]: previous[ACTION] };
const notFound = { app: null, errors: [{ type: "NOT_FOUND" }] };
const hidden = { app: repo(previous[APP], { defaultBranchRef: null }) };

describe("collectGithubData", () => {
  it("collects the same data again when nothing changed", async () => {
    const data = await collect({});
    expect(JSON.stringify(data)).toBe(JSON.stringify(previous));
  });

  it("counts recent commits, leaving out bots", async () => {
    const nodes = [
      commit("2026-12-23T00:00:00Z", "dependabot[bot]"),
      commit("2026-12-22T00:00:00Z"),
      commit("2026-01-01T00:00:00Z"),
    ];
    const data = await collect({
      app: repo(previous[APP], {
        defaultBranchRef: { target: { history: { nodes } } },
      }),
    });
    expect(data[APP]).toMatchObject({
      lastCommit: "2026-12-22T00:00:00Z",
      commits90d: 1,
    });
  });

  it("keeps a repo's entry when the token can't see it, or its contents", async () => {
    const sbom = json({}, 404);
    expect(await collect({ ...notFound, sbom })).toEqual(previous);
    expect(await collect({ ...hidden, sbom })).toEqual(previous);
  });

  it("fails when it can't read a repo and has no entry to keep", async () => {
    for (const app of [notFound, hidden]) {
      await expect(
        collect({ ...app, published: withoutApp }),
      ).rejects.toThrow(`Can't read ${APP}`);
    }
  });

  it("accepts a new repo with no commits yet", async () => {
    const data = await collect({
      app: repo(previous[APP], { defaultBranchRef: null, isEmpty: true }),
      published: withoutApp,
    });
    expect(data[APP].lastCommit).toBeNull();
  });

  it("keeps the dependency edges when the graph fails, or fails without any", async () => {
    const sbom = () => json({}, 500);
    const data = await collect({ sbom: sbom() });
    expect(data[ACTION].usedBy).toEqual([APP]);
    await expect(
      collect({ sbom: sbom(), published: withoutApp }),
    ).rejects.toThrow("no previous edges to keep");
  });

  it("fails when GitHub does", async () => {
    await expect(
      collect({ graphql: json({ message: "Bad gateway" }, 502) }),
    ).rejects.toThrow("GraphQL failed (502)");
    await expect(
      collect({ errors: [{ type: "FORBIDDEN" }] }),
    ).rejects.toThrow("GraphQL failed (200)");
  });
});
