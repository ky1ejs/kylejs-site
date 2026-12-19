import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { hasGps, problemsWith } from "./source-images.mjs";

const jpeg = (width, height, exif) => {
  const image = sharp({
    create: { width, height, channels: 3, background: "#888" },
  });
  return (exif ? image.withExif(exif) : image).jpeg().toBuffer();
};

describe("hasGps", () => {
  it("finds a GPS section, and none where there isn't one", async () => {
    const located = await jpeg(8, 8, {
      IFD0: { Make: "Test" },
      IFD3: { GPSLatitudeRef: "N", GPSLatitude: "40/1 41/1 0/1" },
    });
    const plain = await jpeg(8, 8, { IFD0: { Make: "Test" } });
    expect(hasGps((await sharp(located).metadata()).exif)).toBe(true);
    expect(hasGps((await sharp(plain).metadata()).exif)).toBe(false);
    expect(hasGps(undefined)).toBe(false);
  });
});

describe("problemsWith", () => {
  it("passes a small clean image and names each problem otherwise", async () => {
    const dir = await mkdtemp(join(tmpdir(), "source-images-"));
    const small = join(dir, "small.jpg");
    const large = join(dir, "large.jpg");
    await writeFile(small, await jpeg(800, 600));
    await writeFile(large, await jpeg(3000, 100));
    expect(await problemsWith(small)).toEqual([]);
    expect(await problemsWith(large)).toEqual([
      "is 3000px on its long side (max 2400)",
    ]);
  });
});
