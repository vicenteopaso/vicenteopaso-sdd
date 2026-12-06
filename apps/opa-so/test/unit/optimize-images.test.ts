import sharp from "sharp";
import { describe, expect, it } from "vitest";

// @ts-expect-error -- plain .mjs CLI script without type declarations
import { optimizePng } from "../../scripts/optimize-images.mjs";

async function loosePng(): Promise<Buffer> {
  const width = 256;
  const height = 256;
  const pixels = Buffer.alloc(width * height * 4);
  for (let i = 0; i < pixels.length; i += 4) {
    const x = (i / 4) % width;
    pixels[i] = x < 128 ? 13 : 246;
    pixels[i + 1] = x < 128 ? 12 : 241;
    pixels[i + 2] = x < 128 ? 10 : 231;
    pixels[i + 3] = 255;
  }
  return sharp(pixels, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 0 })
    .toBuffer();
}

describe("optimize-images optimizePng", () => {
  it("returns a smaller encoding that decodes to identical pixels", async () => {
    const input = await loosePng();
    const result = await optimizePng(input);
    if (!result) throw new Error("expected the loose PNG to shrink");

    expect(result.after).toBeLessThan(result.before);
    const [a, b] = await Promise.all(
      [input, result.buffer].map((png) =>
        sharp(png).ensureAlpha().raw().toBuffer(),
      ),
    );
    expect(a.equals(b)).toBe(true);
  });

  it("leaves an already-optimized PNG alone", async () => {
    const once = await optimizePng(await loosePng());
    if (!once) throw new Error("expected the loose PNG to shrink");
    expect(await optimizePng(once.buffer)).toBeNull();
  });

  it("skips PNGs with an ICC profile, whose colours depend on it", async () => {
    const withProfile = await sharp(await loosePng())
      .withIccProfile("p3")
      .png({ compressionLevel: 0 })
      .toBuffer();

    expect((await sharp(withProfile).metadata()).hasProfile).toBe(true);
    expect(await optimizePng(withProfile)).toBeNull();
  });
});
