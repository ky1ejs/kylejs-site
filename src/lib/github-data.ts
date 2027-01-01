/**
 * The GitHub activity and stats behind /projects and the home page.
 *
 * .github/workflows/github-data.yaml collects them every 6 hours
 * (scripts/fetch-github-data.mjs) and publishes one JSON file on this repo's
 * `github-data` release. Every build downloads that file, so a build needs no
 * token and nothing generated is committed (docs/decisions/0003).
 *
 * Node runs this file as it is from scripts/, so it has no imports and only
 * type syntax that can be stripped.
 */

const GITHUB_DATA_URL =
  "https://github.com/ky1ejs/kylejs-site/releases/download/github-data/github.json";

/**
 * The last copy committed before the data left git, at a commit on main. Used
 * only while nothing is published, so the first build needs no release.
 */
const SEED_URL =
  "https://raw.githubusercontent.com/ky1ejs/kylejs-site/55bdbf48514f054ff169bd95ce26cbf06f8f2b80/src/data/github.json";

const ATTEMPTS = 4;
const RETRY_DELAY_MS = 2_000;
const TIMEOUT_MS = 15_000;

/** One repo's entry in the published file. */
export interface RepoStats {
  stars: number;
  forks: number;
  archived: boolean;
  language: string | null;
  /** ISO date of the newest non-bot commit on the default branch. */
  lastCommit: string | null;
  /** Non-bot commits in the last 90 days, up to 100. */
  commits90d: number;
  /** Repos on the site whose dependency graph names this one, e.g. a workflow using an action. */
  usedBy: string[];
}

/** Entries by "owner/name". */
export type GithubData = Record<string, RepoStats>;

const isCount = (v: unknown) => Number.isInteger(v) && (v as number) >= 0;
const isDate = (v: unknown) =>
  typeof v === "string" && !Number.isNaN(Date.parse(v));

const checks: Record<keyof RepoStats, (v: unknown) => boolean> = {
  stars: isCount,
  forks: isCount,
  archived: (v) => typeof v === "boolean",
  language: (v) => v === null || typeof v === "string",
  lastCommit: (v) => v === null || isDate(v),
  commits90d: isCount,
  usedBy: (v) => Array.isArray(v) && v.every((r) => typeof r === "string"),
};

/** Returns `value` as GithubData, or throws naming the first thing wrong with it. */
export function checkGithubData(value: unknown): GithubData {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("GitHub data is not an object of repos");
  }
  const repos = Object.entries(value);
  if (repos.length === 0) throw new Error("GitHub data has no repos");
  for (const [repo, entry] of repos) {
    for (const [key, isValid] of Object.entries(checks)) {
      if (!isValid(entry?.[key])) {
        throw new Error(
          `GitHub data for ${repo} has a bad \`${key}\`: ${JSON.stringify(entry?.[key])}`,
        );
      }
    }
  }
  return value as GithubData;
}

const defaults = {
  fetch: globalThis.fetch,
  check: checkGithubData,
  retryDelayMs: RETRY_DELAY_MS,
  /** When the seed stops standing in for the published data. */
  seedUntil: undefined as Date | undefined,
};

/**
 * The file at `url`, checked. Resolves to undefined when there is none: every
 * attempt got a 404. Throws when it can't be downloaded or is malformed. Both
 * are retried first: replacing the published file leaves a moment with none.
 */
async function download(
  url: string,
  { fetch, check, retryDelayMs }: typeof defaults,
): Promise<GithubData | undefined> {
  let failure: unknown;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    if (attempt > 1) {
      await new Promise((resolve) =>
        setTimeout(resolve, retryDelayMs * (attempt - 1)),
      );
    }
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (res.ok) return check(await res.json());
      if (res.status !== 404) failure = `HTTP ${res.status}`;
    } catch (error) {
      failure = error;
    }
  }
  if (failure === undefined) return undefined;
  throw new Error(`Can't get GitHub data from ${url}`, { cause: failure });
}

/**
 * The published data, or the seed when nothing is published. Throws when
 * neither can be had, when the published file is there but unreachable or
 * malformed, and after `seedUntil`: old data must not hide a fault.
 */
export async function downloadGithubData(
  options: Partial<typeof defaults> = {},
): Promise<{ data: GithubData; published: boolean }> {
  const settings = { ...defaults, ...options };
  const data = await download(GITHUB_DATA_URL, settings);
  if (data) return { data, published: true };
  if (settings.seedUntil && settings.seedUntil < new Date()) {
    throw new Error(`No GitHub data is published at ${GITHUB_DATA_URL}`);
  }
  console.warn(
    "No GitHub data is published. Using the last copy committed to git, until the Update GitHub data workflow publishes some",
  );
  const seed = await download(SEED_URL, settings);
  if (!seed) throw new Error(`No GitHub data at ${SEED_URL}`);
  return { data: seed, published: false };
}
