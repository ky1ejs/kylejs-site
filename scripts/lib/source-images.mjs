// Shared by check-source-images.mjs and optimize-images.mjs: which source
// images are too big to commit, or still carry a location.
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const SOURCE_DIRS = ["src/assets"];
const IMAGE_EXT = /\.(jpe?g|png|webp|avif|tiff?)$/i;
/** Longest side a committed source image may have. Astro builds the sizes pages use from it. */
export const MAX_LONG_SIDE_PX = 2400;
const MAX_SOURCE_BYTES = 1.5 * 1024 * 1024;

export async function* sourceImages(dirs = SOURCE_DIRS) {
  for (const dir of dirs) {
    for (const entry of await readdir(dir, {
      withFileTypes: true,
      recursive: true,
    })) {
      if (entry.isFile() && IMAGE_EXT.test(entry.name))
        yield join(entry.parentPath, entry.name);
    }
  }
}

/**
 * Whether an EXIF block has a GPS section: IFD0 entry 0x8825 (GPS IFD
 * pointer). The block sharp returns starts "Exif\0\0", then a TIFF header.
 */
export function hasGps(exif) {
  if (!exif || exif.length < 14) return false;
  const tiff = exif.subarray(0, 6).toString("latin1") === "Exif\0\0" ? 6 : 0;
  const little = exif.toString("latin1", tiff, tiff + 2) === "II";
  const u16 = (at) =>
    little ? exif.readUInt16LE(tiff + at) : exif.readUInt16BE(tiff + at);
  const u32 = (at) =>
    little ? exif.readUInt32LE(tiff + at) : exif.readUInt32BE(tiff + at);
  const ifd0 = u32(4);
  if (tiff + ifd0 + 2 > exif.length) return false;
  const entries = u16(ifd0);
  for (let i = 0; i < entries; i++) {
    const at = ifd0 + 2 + i * 12;
    if (tiff + at + 2 > exif.length) return false;
    if (u16(at) === 0x8825) return true;
  }
  return false;
}

/** The reasons a source image needs `pnpm images:optimize`, empty when it's fine. */
export async function problemsWith(path) {
  const { size } = await stat(path);
  const meta = await sharp(path).metadata();
  // Orientations 5 to 8 turn the image a quarter, swapping width and height
  const longSide = Math.max(meta.width ?? 0, meta.height ?? 0);
  const problems = [];
  if (hasGps(meta.exif)) problems.push("has GPS location in its EXIF");
  if (longSide > MAX_LONG_SIDE_PX)
    problems.push(
      `is ${longSide}px on its long side (max ${MAX_LONG_SIDE_PX})`,
    );
  if (size > MAX_SOURCE_BYTES)
    problems.push(
      `is ${(size / 1024 / 1024).toFixed(1)} MB (max ${MAX_SOURCE_BYTES / 1024 / 1024} MB)`,
    );
  return problems;
}
