# 0001 Project status from GitHub activity and dependents

Date: 2026-12-19

## Context

The home page and /projects label each project Active, Experiment, In use, Parked or Archived. The first version used one signal: a non-bot commit on the default branch in the last six months, else Parked. That labelled Kyle's finished tools as Parked even though he uses them every day: release-notes-action and check-diff-paths-action run in Cut's workflows, Bugger ships inside Cut, and the macOS bootstrap sets up every Mac. Kyle asked for parked and active to be set automatically, with a sound signal, rather than by hand.

## Choice

`scripts/fetch-github-data.mjs` records two things per repo in `src/data/github.json`, and `statusFor` in `src/lib/github.ts` reads them:

1. **Commits.** A non-bot commit on the default branch in the last six months makes a project Active (or Experiment, when its frontmatter says so). Dependabot and other `[bot]` authors don't count.
2. **Dependents.** `usedBy` lists the repos on the site whose GitHub dependency graph names this repo: an action in a workflow, a Swift package or a Go module. A quiet project that an active, unarchived repo depends on shows as In use.

Anything else quiet is Parked. Archived on GitHub, or `status: archived`, wins over everything.

Frontmatter covers what no signal can see, in both directions: `status: in-use` for a project used without a dependency edge (the macOS bootstrap, run by hand on a new Mac); `active` or `parked` to force that status when the data is wrong (a stale dependency pin, work kept in another repo); `experiment` and `archived` as before. Only archived beats a forced status.

## Why this signal

- **Dependents are the evidence of use that GitHub can see.** A workflow or package manifest that names the repo is a real, current use, read from the dependent's default branch. It got all the cases right: Cut's graph names Bugger and both actions.
- **Releases, tags and Dependabot merges were weaker.** A release can be cut by a bot with nothing new, and a merged Dependabot bump shows maintenance, not use. Neither would have caught the actions, which have neither.
- **Traffic and clone counts need push access to every repo and are noisy,** so they were left out.

## Freshness, limits and tokens

- The data refreshes every 6 hours (`.github/workflows/github-data.yaml`, at 17 minutes past 00:00, 06:00, 12:00 and 18:00 UTC). When it changed, the job pushes the `github-data` branch and sets its PR to merge once `main`'s required checks pass, since `main`'s protection refuses a direct push; the merge deploys. So the data is 6 hours old at most, plus however long that check takes. A status is worked out when the site builds, so one that changes only because time passed (Active to Parked after six months) shows at the next build: the next data change or any other merge. Dates on the page are relative to the reader's own day, computed in the browser before paint, so a static build never freezes them.
- Each run makes one GraphQL request for every repo and one REST request per repo for its dependency graph (about 25 calls), far below the 5,000-an-hour limit.
- The token needs read access to repository contents and metadata, nothing more. Public repos are readable with the workflow's own token; `GH_DATA_TOKEN` adds the private ones named in `activityRepo` (Cut). A repo whose dependency graph is off or unreadable keeps the edges the previous run found, with a warning.

## What would reopen this

- A dependent outside the repos on the site matters (only the site's own project repos are scanned for dependencies).
- GitHub's dependency graph stops covering a package type these projects use, or the SBOM endpoint changes.
- Too many projects need the `in-use` override, which would mean a better signal exists.
