import sharp from "sharp";
import { describe, expect, it } from "vitest";

import {
  compressOgImageResponse,
  compressOgPng,
  compressPngLossless,
  OG_MAX_CHANNEL_DELTA,
} from "../../lib/png-compression";

// A flat-colour image like an OG card, encoded the way Satori/resvg leave it:
// default zlib level and no adaptive filtering.
async function makeLoosePng(): Promise<Buffer> {
  const width = 600;
  const height = 315;
  const pixels = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const band = x < width / 2;
      pixels[i] = band ? 12 : 207;
      pixels[i + 1] = band ? 11 : 32;
      pixels[i + 2] = band ? 9 : 29;
      pixels[i + 3] = 255;
    }
  }
  return sharp(pixels, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 1, adaptiveFiltering: false })
    .toBuffer();
}

async function rgba(png: Buffer): Promise<Buffer> {
  return sharp(png).ensureAlpha().raw().toBuffer();
}

describe("compressPngLossless", () => {
  it("shrinks a loosely encoded PNG without changing a single pixel", async () => {
    const input = await makeLoosePng();
    const output = await compressPngLossless(input);

    expect(output.length).toBeLessThan(input.length);
    expect((await rgba(output)).equals(await rgba(input))).toBe(true);
  });

  it("returns the input when it is already as small as it gets", async () => {
    const once = await compressPngLossless(await makeLoosePng());
    const twice = await compressPngLossless(once);

    expect(twice).toBe(once);
  });

  it("leaves 16-bit PNGs alone so no precision is lost", async () => {
    const input = await sharp({
      create: { width: 8, height: 8, channels: 3, background: "#cf201d" },
    })
      .png({ compressionLevel: 0 })
      .toColourspace("rgb16")
      .toBuffer();

    expect((await sharp(input).metadata()).depth).toBe("ushort");
    expect(await compressPngLossless(input)).toBe(input);
  });
});

// A full-gamut gradient: a 256-colour palette is far smaller than the
// lossless encoding, but shifts some channels well past the tolerance (~43).
async function makeBandingPng(): Promise<Buffer> {
  const width = 96;
  const height = 96;
  const pixels = Buffer.alloc(width * height * 3);
  let seed = 3;
  const grain = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return (seed % 5) - 2;
  };
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 3;
      pixels[i] = clamp(Math.round(x * 2.66) + grain());
      pixels[i + 1] = clamp(Math.round(y * 2.66) + grain());
      pixels[i + 2] = clamp(((x * 7 + y * 13) % 256) + grain());
    }
  }
  return sharp(pixels, { raw: { width, height, channels: 3 } })
    .png({ compressionLevel: 1 })
    .toBuffer();
}

function maxDelta(a: Buffer, b: Buffer): number {
  let max = 0;
  for (let i = 0; i < a.length; i++) {
    max = Math.max(max, Math.abs((a[i] ?? 0) - (b[i] ?? 0)));
  }
  return max;
}

describe("compressOgPng", () => {
  it("uses a palette PNG when it stays within the colour tolerance", async () => {
    // A two-axis gradient with slight grain (like antialiased text edges):
    // too many colours for an exact palette and poorly compressible
    // losslessly, yet every colour sits close to its neighbours.
    const width = 300;
    const height = 160;
    const pixels = Buffer.alloc(width * height * 3);
    let seed = 7;
    const grain = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return (seed % 5) - 2;
    };
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 3;
        pixels[i] = 120 + Math.round((x / width) * 100) + grain();
        pixels[i + 1] = 20 + Math.round((y / height) * 60) + grain();
        pixels[i + 2] = 30 + grain();
      }
    }
    const input = await sharp(pixels, { raw: { width, height, channels: 3 } })
      .png({ compressionLevel: 1 })
      .toBuffer();

    const output = await compressOgPng(input);

    expect(output.length).toBeLessThan(
      (await compressPngLossless(input)).length,
    );
    expect(maxDelta(await rgba(input), await rgba(output))).toBeLessThanOrEqual(
      OG_MAX_CHANNEL_DELTA,
    );
  });

  it("falls back to the lossless encoding when quantizing would band", async () => {
    const input = await makeBandingPng();
    // Precondition: the palette candidate is smaller, so only the colour
    // tolerance can reject it.
    const palette = await sharp(input)
      .png({ palette: true, quality: 100, effort: 10, compressionLevel: 9 })
      .toBuffer();
    expect(palette.length).toBeLessThan(
      (await compressPngLossless(input)).length,
    );

    const output = await compressOgPng(input);

    expect((await rgba(output)).equals(await rgba(input))).toBe(true);
  });
});

describe("compressOgImageResponse", () => {
  it("keeps status and headers and serves the smaller image", async () => {
    const input = await makeLoosePng();
    const response = new Response(new Uint8Array(input), {
      status: 200,
      headers: {
        "content-type": "image/png",
        "cache-control": "public, immutable, no-transform, max-age=31536000",
        "content-length": String(input.length),
      },
    });

    const compressed = await compressOgImageResponse(response);
    const body = Buffer.from(await compressed.arrayBuffer());

    expect(compressed.status).toBe(200);
    expect(compressed.headers.get("content-type")).toBe("image/png");
    expect(compressed.headers.get("cache-control")).toContain("immutable");
    expect(compressed.headers.get("content-length")).toBeNull();
    expect(body.length).toBeLessThan(input.length);
    expect(maxDelta(await rgba(body), await rgba(input))).toBeLessThanOrEqual(
      OG_MAX_CHANNEL_DELTA,
    );
  });

  it("serves the original bytes when the body is not a decodable image", async () => {
    const garbage = Buffer.from("not a png");
    const compressed = await compressOgImageResponse(
      new Response(new Uint8Array(garbage), {
        headers: { "content-type": "image/png" },
      }),
    );

    expect(Buffer.from(await compressed.arrayBuffer()).equals(garbage)).toBe(
      true,
    );
  });
});
