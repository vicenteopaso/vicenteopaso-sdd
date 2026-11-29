import sharp from "sharp";
import { describe, expect, it } from "vitest";

import {
  compressPngLossless,
  compressPngResponse,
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

describe("compressPngResponse", () => {
  it("keeps status and headers and serves the smaller, identical image", async () => {
    const input = await makeLoosePng();
    const response = new Response(new Uint8Array(input), {
      status: 200,
      headers: {
        "content-type": "image/png",
        "cache-control": "public, immutable, no-transform, max-age=31536000",
        "content-length": String(input.length),
      },
    });

    const compressed = await compressPngResponse(response);
    const body = Buffer.from(await compressed.arrayBuffer());

    expect(compressed.status).toBe(200);
    expect(compressed.headers.get("content-type")).toBe("image/png");
    expect(compressed.headers.get("cache-control")).toContain("immutable");
    expect(compressed.headers.get("content-length")).toBeNull();
    expect(body.length).toBeLessThan(input.length);
    expect((await rgba(body)).equals(await rgba(input))).toBe(true);
  });

  it("serves the original bytes when the body is not a decodable image", async () => {
    const garbage = Buffer.from("not a png");
    const compressed = await compressPngResponse(
      new Response(new Uint8Array(garbage), {
        headers: { "content-type": "image/png" },
      }),
    );

    expect(Buffer.from(await compressed.arrayBuffer()).equals(garbage)).toBe(
      true,
    );
  });
});
