import data from "../data/github.json";
import type { ProjectStatus } from "../design/components";

/** One repo's entry in src/data/github.json, written by scripts/fetch-github-data.mjs. */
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
  usedBy?: string[];
}

const stats: Record<string, RepoStats> = data;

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

function repoStats(project: ProjectData): RepoStats | undefined {
  const repo = project.activityRepo ?? project.repo;
  return repo ? stats[repo] : undefined;
}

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
 * archived. A project without GitHub data shows its frontmatter status, else
 * active.
 */
export function statusFor(
  override: StatusOverride | undefined,
  s: RepoStats | undefined,
  now = new Date(),
  all: Record<string, RepoStats> = stats,
): ProjectStatus {
  if (s?.archived || override === "archived") return "archived";
  if (override === "active" || override === "parked") return override;
  if (!s) return override ?? "active";
  if (isQuiet(s, now)) {
    const usedByActive = (s.usedBy ?? []).some((repo) => {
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

export const displayStatus = (p: ProjectData) =>
  statusFor(p.status, repoStats(p));
export const compareActivity = (a: ProjectData, b: ProjectData) =>
  compareStats(repoStats(a), repoStats(b));
export const repoMeta = (p: ProjectData) => metaFor(repoStats(p));

/** ISO date of the last commit, or "" without one. */
export const lastCommitAt = (p: ProjectData) => repoStats(p)?.lastCommit ?? "";
