// Fails CI on grammar slips the spelling check can't see. See lib/prose.mjs.
import console from "node:console";
import { glob, readFile } from "node:fs/promises";
import process from "node:process";
import { proseProblems } from "./lib/prose.mjs";

const PATTERNS = ["content/**/*.{md,mdx}", "src/content/**/*.{md,mdx}"];

const errors = [];
let count = 0;
for (const pattern of PATTERNS) {
  for await (const path of glob(pattern)) {
    count++;
    const problems = await proseProblems(await readFile(path, "utf8"), path);
    for (const { line, message } of problems) {
      errors.push(`${path}:${line} ${message}`);
    }
  }
}

console.log(`Checked ${count} content files.`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
