import sharp from "sharp";

import { logError } from "@/lib/error-logging";
import { optimizePngLossless } from "@/lib/png-optimize.mjs";

/**
 * Largest per-channel difference (out of 255) palette quantization may
 * introduce in an OG thumbnail before the lossless encoding is used instead.
 * The flat-colour OG cards quantize at 6-9; a photo-heavy design that bands
 * visibly would exceed it and fall back automatically.
 */
export const OG_MAX_CHANNEL_DELTA = 16;

/**
 * Losslessly re-encodes a PNG (lib/png-optimize.mjs); returns the input when
 * no smaller pixel-identical encoding exists.
 */
export async function compressPngLossless(input: Buffer): Promise<Buffer> {
  return (await optimizePngLossless(input)) ?? input;
}

function maxChannelDelta(a: Buffer, b: Buffer): number {
  let max = 0;
  for (let i = 0; i < a.length; i++) {
    const delta = Math.abs((a[i] ?? 0) - (b[i] ?? 0));
    if (delta > max) max = delta;
  }
  return max;
}

/**
 * Smallest acceptable encoding for an Open Graph thumbnail: a 256-colour
 * palette PNG (lossy, visually indistinguishable on the flat-colour cards,
 * about half the size) when it stays within OG_MAX_CHANNEL_DELTA, otherwise
 * the lossless re-encode.
 */
export async function compressOgPng(input: Buffer): Promise<Buffer> {
  const lossless = await compressPngLossless(input);
  // quality/effort imply palette mode in sharp: this is the lossy candidate.
  const palette = await sharp(input)
    .png({ palette: true, quality: 100, effort: 10, compressionLevel: 9 })
    .toBuffer();
  if (palette.length >= lossless.length) return lossless;

  const [original, quantized] = await Promise.all(
    [input, palette].map((png) => sharp(png).ensureAlpha().raw().toBuffer()),
  );
  if (
    !original ||
    !quantized ||
    original.length !== quantized.length ||
    maxChannelDelta(original, quantized) > OG_MAX_CHANNEL_DELTA
  ) {
    return lossless;
  }
  return palette;
}

/**
 * Applies compressOgPng to a generated image response (next/og
 * ImageResponse). Satori/resvg encode truecolour at default zlib settings;
 * link-preview crawlers download every OG image on every share, so the
 * size is paid repeatedly. Status and headers are kept; if compression
 * fails, the original bytes are served.
 */
export async function compressOgImageResponse(
  response: Response,
): Promise<Response> {
  const input = Buffer.from(await response.arrayBuffer());
  let body: Buffer = input;
  try {
    body = await compressOgPng(input);
  } catch (error) {
    logError(error, {
      component: "png-compression",
      action: "compressOgImageResponse",
      metadata: { bytes: input.length },
    });
  }

  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(new Uint8Array(body), {
    status: response.status,
    headers,
  });
}
