import console from "node:console";

const RECENT_DAYS = 90;

// A dependency graph package that is one of our repos: a GitHub Action
// (`pkg:githubactions/owner/repo@v1`, or a subpath of one), a Swift package or
// a Go module hosted on GitHub. Lowercase "owner/repo", or undefined.
function repoOfPackage(purl) {
  const match = purl.match(
    /^pkg:(?:githubactions\/|swift\/github\.com\/|golang\/github\.com\/)([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/@]|$)/i,
  );
  return match ? `${match[1]}/${match[2]}`.toLowerCase() : undefined;
}

// Dependabot, GitHub Actions and other apps don't count as work on the project
const isBot = (node) =>
  node.author.user?.login.endsWith("[bot]") ||
  /\[bot\]|dependabot/i.test(node.author.name ?? "");

/**
 * Activity and stats for each repo ("owner/name"), and which of them depend
 * on each other. `previous` is the published data: a repo this token can't
 * read keeps its entry from there, with a warning. Throws when GitHub fails,
 * or when a repo can't be read and has no previous entry.
 */
export async function collectGithubData({
  repos,
  token,
  previous,
  fetch = globalThis.fetch,
  now = new Date(),
}) {
  async function graphql(query) {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        authorization: `bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ query }),
    });
    const body = await res.json();
    // A repo the token can't see comes back as null with a NOT_FOUND error
    const errors = (body.errors ?? []).filter((e) => e.type !== "NOT_FOUND");
    if (!res.ok || errors.length > 0) {
      throw new Error(
        `GitHub GraphQL failed (${res.status}): ${JSON.stringify(body.errors ?? body)}`,
      );
    }
    return body.data;
  }

  // Midnight UTC, so runs on the same day ask the same question
  const since = new Date(now.getTime() - RECENT_DAYS * 86_400_000);
  since.setUTCHours(0, 0, 0, 0);

  // One aliased field per repo, all in one request
  const fields = repos
    .map((full, i) => {
      const [owner, name] = full.split("/");
      return `r${i}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) {
        stargazerCount
        forkCount
        isArchived
        isEmpty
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

  const data = await graphql(`query { ${fields} }`);

  // The repos each repo depends on, from GitHub's dependency graph (its SBOM
  // endpoint, which needs only read access to the repo's contents). undefined
  // when the graph can't be read: it is off for the repo, or the token can't
  // see it (404), or GitHub failed and there are previous edges to keep.
  async function dependenciesOf(full) {
    const res = await fetch(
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
      console.warn(
        `No dependency graph for ${full}; keeping its previous edges`,
      );
      for (const [target, entry] of Object.entries(previous)) {
        if (entry.usedBy?.includes(full) && usedBy.has(target))
          usedBy.get(target).add(full);
      }
    }
  }

  const out = {};
  repos.forEach((full, i) => {
    const repo = data[`r${i}`];
    // No default branch, though the repo has or had commits: the token can see
    // the repo but not its contents. Without its commits the project would show
    // as parked.
    const contentsHidden =
      repo &&
      !repo.defaultBranchRef &&
      (!repo.isEmpty || previous[full]?.lastCommit);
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
  return out;
}
