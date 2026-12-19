// Rewrites source images that check-source-images.mjs would fail: turns them
// upright, drops all metadata but the colour profile, and resizes to the
// longest side allowed. Leaves images that already pass untouched.
//
// Usage: pnpm images:optimize [file ...]   (default: every image in src/assets)
import { rename } from "node:fs/promises";
import console from "node:console";
import process from "node:process";
import sharp from "sharp";
import {
  MAX_LONG_SIDE_PX,
  problemsWith,
  sourceImages,
} from "./lib/source-images.mjs";

const files = process.argv.slice(2);
const paths = files.length ? files : await Array.fromAsync(sourceImages());

let changed = 0;
for (const path of paths) {
  const problems = await problemsWith(path);
  if (!problems.length) continue;
  const image = sharp(path)
    .rotate()
    .resize({
      width: MAX_LONG_SIDE_PX,
      height: MAX_LONG_SIDE_PX,
      fit: "inside",
      withoutEnlargement: true,
    })
    .keepIccProfile();
  const format = (await sharp(path).metadata()).format;
  if (format === "jpeg") image.jpeg({ quality: 82, mozjpeg: true });
  else if (format === "png") image.png({ compressionLevel: 9 });
  else if (format === "webp") image.webp({ quality: 82 });
  else if (format === "avif") image.avif({ quality: 60 });
  const tmp = `${path}.tmp`;
  await image.toFile(tmp);
  await rename(tmp, path);
  changed++;
  console.log(`${path}: fixed (${problems.join(", ")})`);
}
console.log(
  changed ? `Rewrote ${changed} image(s). Commit them.` : "Nothing to fix.",
);
