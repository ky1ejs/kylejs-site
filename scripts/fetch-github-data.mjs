// Collects activity and stats for every repo named in src/content/projects
// (`activityRepo`, else `repo`), and which of those repos depend on each
// other, into one JSON file. .github/workflows/github-data.yaml runs it every
// 6 hours and publishes the file for site builds to download
// (docs/decisions/0003). docs/decisions/0001 says how the site turns it into a
// project's status.
//
// Starts from the published file: a repo the token can't read (a private repo
// in another org, say) keeps its previous entry, with a warning, rather than
// failing the run. A run that finds nothing published fails, because values it
// should have kept would be lost without a sign; FROM_SCRATCH=true overrides
// that when the file is really gone.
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
import { collectGithubData } from "./lib/github-data.mjs";

const PROJECTS_DIR = "src/content/projects";

const token = process.env.GITHUB_TOKEN;
const outFile = process.argv[2];
if (!token || !outFile) {
  console.error(
    "Usage: GITHUB_TOKEN=$(gh auth token) node scripts/fetch-github-data.mjs <output file>",
  );
  process.exit(1);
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

// Unchecked: when a new field is added, the published file doesn't have it yet.
// What this run writes is checked below
const published = await downloadGithubData({ check: (data) => data });
if (!published && process.env.FROM_SCRATCH !== "true") {
  console.error(
    "No GitHub data is published. If the file is really gone, run again with FROM_SCRATCH=true",
  );
  process.exit(1);
}

const data = checkGithubData(
  await collectGithubData({ repos, token, previous: published ?? {} }),
);

// No timestamp in the file, so it only changes when the data does
const changed = JSON.stringify(data) !== JSON.stringify(published);
await writeFile(outFile, JSON.stringify(data, null, 2) + "\n");
if (process.env.GITHUB_OUTPUT) {
  await appendFile(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
}
console.log(
  `Wrote ${repos.length} repos to ${outFile}: ${changed ? "changed" : "same as published"}`,
);
