import type { ProjectStatus } from "../design/components";
import {
  downloadGithubData,
  type GithubData,
  type RepoStats,
} from "./github-data";

/** A project's frontmatter `status`, which adjusts what GitHub activity says. */
type StatusOverride =
  "experiment" | "in-use" | "active" | "parked" | "archived";

interface ProjectData {
  status?: StatusOverride;
  repo?: string;
  activityRepo?: string;
}

/** Stars below this aren't worth showing. */
const MIN_STARS = 5;
/** A project with no commit for this long shows as parked. */
const PARKED_AFTER_DAYS = 183;
/**
 * From here a build with no published data fails rather than use the seed from
 * 1 January 2027, whose projects would start to show as parked that summer.
 */
const SEED_UNTIL = new Date("2027-03-01T00:00:00Z");

/** No commit in six months, or no commits at all. */
function isQuiet(s: RepoStats, now: Date): boolean {
  const days = s.lastCommit
    ? (now.getTime() - Date.parse(s.lastCommit)) / 86_400_000
    : Infinity;
  return days > PARKED_AFTER_DAYS;
}

/**
 * The status to show (docs/decisions/0001-project-status.md):
 * - archived: the repo is archived on GitHub, or the frontmatter says so
 * - active, or experiment when the frontmatter says so: a commit in six months
 * - in-use: no commit in six months, but a repo with recent commits depends
 *   on it, or the frontmatter says `in-use`
 * - parked: anything else with no commit in six months
 * `status: active` or `parked` in the frontmatter wins over the data, below
 * archived. A project with no repo shows its frontmatter status, else active.
 */
export function statusFor(
  override: StatusOverride | undefined,
  s: RepoStats | undefined,
  now = new Date(),
  all: GithubData = {},
): ProjectStatus {
  if (s?.archived || override === "archived") return "archived";
  if (override === "active" || override === "parked") return override;
  if (!s) return override ?? "active";
  if (isQuiet(s, now)) {
    const usedByActive = s.usedBy.some((repo) => {
      const dependent = all[repo];
      return dependent && !dependent.archived && !isQuiet(dependent, now);
    });
    return override === "in-use" || usedByActive ? "in-use" : "parked";
  }
  return override === "experiment" ? "experiment" : "active";
}

/** For sorting, most active first: recent commits, then the newest commit. */
export function compareStats(
  a: RepoStats | undefined,
  b: RepoStats | undefined,
): number {
  const last = (s?: RepoStats) =>
    s?.lastCommit ? Date.parse(s.lastCommit) : 0;
  return (b?.commits90d ?? 0) - (a?.commits90d ?? 0) || last(b) - last(a);
}

/**
 * "Swift · 61★": language, and stars when there are a few. The last commit
 * shows beside it as a relative date (`lastCommitAt`).
 */
export function metaFor(s: RepoStats | undefined): string | undefined {
  if (!s) return undefined;
  const parts = [
    s.language,
    s.stars >= MIN_STARS ? `${s.stars}★` : null,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : undefined;
}

/** What the pages show for a project, read from `data`. */
export function activityFrom(data: GithubData) {
  const statsOf = (p: ProjectData): RepoStats | undefined => {
    const repo = p.activityRepo ?? p.repo;
    return repo ? data[repo] : undefined;
  };
  return {
    /**
     * undefined for a repo the data doesn't have yet, as when a project was
     * just added: calling it active could be wrong.
     */
    displayStatus: (p: ProjectData): ProjectStatus | undefined => {
      const s = statsOf(p);
      const pending = !s && !p.status && (p.activityRepo ?? p.repo);
      return pending ? undefined : statusFor(p.status, s, new Date(), data);
    },
    compareActivity: (a: ProjectData, b: ProjectData) =>
      compareStats(statsOf(a), statsOf(b)),
    repoMeta: (p: ProjectData) => metaFor(statsOf(p)),
    /** ISO date of the last commit, or "" without one. */
    lastCommitAt: (p: ProjectData) => statsOf(p)?.lastCommit ?? "",
  };
}

async function loadActivity() {
  try {
    const { data } = await downloadGithubData({ seedUntil: SEED_UNTIL });
    return activityFrom(data);
  } catch (error) {
    // A build without the data would show wrong statuses, so it fails and the
    // live site stays as it is. The dev server still has to work offline.
    if (!import.meta.env.DEV) throw error;
    console.warn("Showing projects without GitHub data:", error);
    return activityFrom({});
  }
}

let activity: ReturnType<typeof loadActivity> | undefined;

/** The published GitHub data, downloaded once per build or dev server. */
export const projectActivity = () => (activity ??= loadActivity());
