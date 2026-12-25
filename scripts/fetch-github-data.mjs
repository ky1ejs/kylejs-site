// Collects activity and stats for every repo named in src/content/projects
// (`activityRepo`, else `repo`), and which of those repos depend on each
// other, into one JSON file. .github/workflows/github-data.yaml runs it every
// 6 hours and publishes the file for site builds to download
// (docs/decisions/0003). docs/decisions/0001 says how the site turns it into a
// project's status.
//
// Starts from the published file: a repo the token can't read (a private repo
// in another org, say) keeps its previous entry, with a warning, rather than
// failing the run. With nothing to keep, the run fails.
//
// Usage: GITHUB_TOKEN=... node scripts/fetch-github-data.mjs <output file>
// Locally: GITHUB_TOKEN=$(gh auth token) node scripts/fetch-github-data.mjs github.json
//
// In GitHub Actions it sets the step output `changed` to true or false.
import { appendFile, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import process from "node:process";
import console from "node:console";
import {
  checkGithubData,
  downloadGithubData,
} from "../src/lib/github-data.ts";

const PROJECTS_DIR = "src/content/projects";
const RECENT_DAYS = 90;

const token = process.env.GITHUB_TOKEN;
const outFile = process.argv[2];
if (!token || !outFile) {
  console.error(
    "Usage: GITHUB_TOKEN=$(gh auth token) node scripts/fetch-github-data.mjs <output file>",
  );
  process.exit(1);
}

async function graphql(query, variables, { allowNotFound = false } = {}) {
  const res = await globalThis.fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      authorization: `bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  const errors = (body.errors ?? []).filter(
    (e) => !(allowNotFound && e.type === "NOT_FOUND"),
  );
  if (!res.ok || errors.length > 0) {
    throw new Error(
      `GitHub GraphQL failed (${res.status}): ${JSON.stringify(body.errors ?? body)}`,
    );
  }
  return body.data;
}

// Each project's `activityRepo`, else its `repo`
const files = (await readdir(PROJECTS_DIR)).filter((f) => f.endsWith(".md"));
const field = (text, key) =>
  text.match(
    new RegExp(`^${key}:\\s*"?([\\w.-]+\\/[\\w.-]+)"?\\s*$`, "m"),
  )?.[1];
const repos = [];
for (const file of files) {
  const text = await readFile(join(PROJECTS_DIR, file), "utf8");
  const repo = field(text, "activityRepo") ?? field(text, "repo");
  if (repo) repos.push(repo);
}
repos.sort((a, b) => a.localeCompare(b));

const published = await downloadGithubData();
if (!published) console.warn("No published data; starting from nothing");
const previous = published ?? {};

// Midnight UTC, so runs on the same day ask the same question
const since = new Date(Date.now() - RECENT_DAYS * 86_400_000);
since.setUTCHours(0, 0, 0, 0);

// One aliased field per repo, all in one request
const fields = repos
  .map((full, i) => {
    const [owner, name] = full.split("/");
    return `r${i}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) {
      stargazerCount
      forkCount
      isArchived
      primaryLanguage { name }
      defaultBranchRef {
        target {
          ... on Commit {
            history(first: 100) { nodes { committedDate author { name user { login } } } }
          }
        }
      }
    }`;
  })
  .join("\n");

const data = await graphql(`query { ${fields} }`, {}, { allowNotFound: true });

// A dependency graph package that is one of our repos: a GitHub Action
// (`pkg:githubactions/owner/repo@v1`, or a subpath of one), a Swift package or
// a Go module hosted on GitHub. Lowercase "owner/repo", or undefined.
function repoOfPackage(purl) {
  const match = purl.match(
    /^pkg:(?:githubactions\/|swift\/github\.com\/|golang\/github\.com\/)([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/@]|$)/i,
  );
  return match ? `${match[1]}/${match[2]}`.toLowerCase() : undefined;
}

// The repos each repo depends on, from GitHub's dependency graph (its SBOM
// endpoint, which needs only read access to the repo's contents). undefined
// when the graph can't be read: it is off for the repo, or the token can't
// see it (404), or GitHub failed and there are previous edges to keep.
async function dependenciesOf(full) {
  const res = await globalThis.fetch(
    `https://api.github.com/repos/${full}/dependency-graph/sbom`,
    {
      headers: {
        authorization: `bearer ${token}`,
        accept: "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
      },
    },
  );
  if (!res.ok) {
    if (res.status !== 404 && !previous[full])
      throw new Error(
        `No dependency graph for ${full} (HTTP ${res.status}), and there are no previous edges to keep`,
      );
    return undefined;
  }
  const { sbom } = await res.json();
  const found = new Set();
  for (const pkg of sbom.packages ?? []) {
    for (const ref of pkg.externalRefs ?? []) {
      const repo = repoOfPackage(ref.referenceLocator ?? "");
      if (repo && repo !== full.toLowerCase()) found.add(repo);
    }
  }
  return found;
}

// usedBy: the repos on the site that depend on each repo. A repo whose graph
// can't be read keeps the edges from it that the previous run found.
const byLowercase = new Map(repos.map((r) => [r.toLowerCase(), r]));
const usedBy = new Map(repos.map((r) => [r, new Set()]));
for (const full of repos) {
  const deps = await dependenciesOf(full);
  if (deps) {
    for (const dep of deps) {
      const target = byLowercase.get(dep);
      if (target) usedBy.get(target).add(full);
    }
  } else {
    console.warn(`No dependency graph for ${full}; keeping its previous edges`);
    for (const [target, entry] of Object.entries(previous)) {
      if (entry.usedBy?.includes(full) && usedBy.has(target))
        usedBy.get(target).add(full);
    }
  }
}

// Dependabot, GitHub Actions and other apps don't count as work on the project
const isBot = (node) =>
  node.author.user?.login.endsWith("[bot]") ||
  /\[bot\]|dependabot/i.test(node.author.name ?? "");

const out = {};
repos.forEach((full, i) => {
  const repo = data[`r${i}`];
  // No default branch where there was one: the token can see the repo but not
  // its contents. Without its commits the project would show as parked.
  const contentsHidden = !repo?.defaultBranchRef && previous[full]?.lastCommit;
  if (!repo || contentsHidden) {
    if (!previous[full])
      throw new Error(
        `Can't read ${full}, and there is no previous entry to keep`,
      );
    console.warn(
      `Can't read ${full} with this token; keeping its previous entry`,
    );
    out[full] = { ...previous[full], usedBy: [...usedBy.get(full)].sort() };
    return;
  }
  // Newest first, at most the last 100 commits on the default branch
  const commits = (repo.defaultBranchRef?.target.history.nodes ?? []).filter(
    (n) => !isBot(n),
  );
  const recent = commits.filter(
    (n) => new Date(n.committedDate) >= since,
  ).length;
  out[full] = {
    stars: repo.stargazerCount,
    forks: repo.forkCount,
    archived: repo.isArchived,
    language: repo.primaryLanguage?.name ?? null,
    lastCommit: commits[0]?.committedDate ?? null,
    // Counts to 100 at most; enough to rank by
    [`commits${RECENT_DAYS}d`]: recent,
    usedBy: [...usedBy.get(full)].sort(),
  };
});

// No timestamp in the file, so it only changes when the data does
const changed =
  JSON.stringify(checkGithubData(out)) !== JSON.stringify(published);
await writeFile(outFile, JSON.stringify(out, null, 2) + "\n");
if (process.env.GITHUB_OUTPUT) {
  await appendFile(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
}
console.log(
  `Wrote ${repos.length} repos to ${outFile}: ${changed ? "changed" : "same as published"}`,
);
