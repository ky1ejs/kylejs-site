# 0003 GitHub data lives outside git

Date: 2026-12-24

Supersedes the refresh described in [0001](0001-project-status.md). How a status is worked out is unchanged.

## Context

`src/data/github.json` was committed, and a job every 6 hours opened and merged a pull request to change it. The merge was what redeployed the site. That was up to four pull requests a day with nothing to review. Kyle asked for a refresh to be just a build of `main`, with no generated file committed.

## Choice

1. `.github/workflows/github-data.yaml` runs `scripts/fetch-github-data.mjs` every 6 hours, and when a push to `main` changes a project or how the data is collected. It starts from the last published data, so a repo it can't read keeps its previous values.
2. When the data changed, the job replaces `github.json` on the repo's `github-data` release and POSTs to a Cloudflare [deploy hook](https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks/), which makes Workers Builds build and deploy `main` as it is. When nothing changed, it does neither.
3. Every build, wherever it runs, downloads that file over its public URL (`src/lib/github-data.ts`), checks its shape, and reads statuses from it.
4. While nothing is published, builds and the job start from a seed: the last `github.json` committed to `main`, read from that commit by its hash. So the change could merge with no release made by hand, and the run its merge starts publishes the first one. From 1 March 2027 builds refuse the seed (`SEED_UNTIL` in `src/lib/github.ts`): its projects would start to show as parked that summer.

## When something fails

- **GitHub's API fails, or the token has expired:** the job fails before it publishes anything. The published file and the live site stay as they were.
- **A build can't download the file, or the file is malformed:** four tries, then the build fails. Cloudflare keeps serving the last deployment. The build never falls back to blank stats.
- **A project's repo isn't in the file yet,** because the project was just added: it shows with no status and no stats, under "Just added" when /projects is grouped by status, rather than as Active, which could be wrong.
- **The dev server can't download it:** it warns and shows projects with no status but their frontmatter's, so `pnpm dev` works offline. Restart it to try again.
- **The deploy hook fails:** the job fails with the new data already published. The next build of any kind picks it up. Re-running the job, or running the workflow by hand, rebuilds even though the data is unchanged.
- **The published file is gone:** the next run publishes a new one, and a repo that run can't read gets the seed's values. Until then builds fail, or before March 2027 warn and use the seed. A file that is there but unreachable or malformed fails the build whatever the date.

## Why not fetch inside the build

It is one step shorter, but every Cloudflare build would need a token that can read a private repo (Cut). A build runs the code of every npm dependency, and Workers Builds also builds Dependabot's branches, so a compromised package could read that token. Here only one script with no dependencies sees it, in a workflow on `main`. It also gives pull requests, Dependabot and local builds the same real data with no token, and keeps the last good values without a second store.

## Why a release

It is the one place in the repo's own GitHub that a workflow can write with its built-in token and anyone can read without one, outside git history. Workflow artifacts need a token to download, a data branch is still commits, and Cloudflare storage would need another credential. The release is a prerelease named "GitHub data", so it never shows as the latest release. Immutable releases must stay off in this repo, or the file can't be replaced.

## Limits

- The data is 6 hours old at most, plus a build. A project added in a pull request shows without a status or stats in its preview, and gets them minutes after it merges.
- A new field takes two pull requests: publish it first, then have the build require and read it. The build checks every field, so a field the published file lacks fails it.
- GitHub turns off scheduled workflows in a public repo after 60 days with no activity. The refresh used to commit, which counted; now only real work and dependency updates do. **Enable workflow** in the Actions tab turns it back on.
- The deploy hook's URL is a repository secret, `CLOUDFLARE_DEPLOY_HOOK`. Anyone holding it can only start a build of `main`. While it isn't set the job still publishes, with a warning on the run, and the site picks the data up at `main`'s next build.

## What would reopen this

- The site needs data that must not be public: the release is.
- The repo turns on immutable releases.
- Workers Builds gets scheduled builds, or secrets that only a dependency-free step can read.
