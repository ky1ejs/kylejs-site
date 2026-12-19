// Fails CI when a committed source image is too big or carries a location.
// Astro strips metadata from the images it builds, but the repo is public, so
// the originals in src/assets are downloadable as they were committed.
// Fix with `pnpm images:optimize`, then commit the result.
import console from "node:console";
import process from "node:process";
import { problemsWith, sourceImages } from "./lib/source-images.mjs";

const errors = [];
let count = 0;
for await (const path of sourceImages()) {
  count++;
  const problems = await problemsWith(path);
  if (problems.length) errors.push(`${path} ${problems.join(", and ")}.`);
}

console.log(`Checked ${count} source images.`);
if (errors.length) {
  console.error(errors.join("\n"));
  console.error(
    "\nRun `pnpm images:optimize` to strip metadata and resize them, then commit the files it changed.",
  );
  process.exit(1);
}
