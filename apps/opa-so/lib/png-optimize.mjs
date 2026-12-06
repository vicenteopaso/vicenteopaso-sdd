// Lossless PNG re-encoder shared by scripts/optimize-images.mjs (committed
// assets) and lib/png-compression.ts (generated OG thumbnails). Plain .mjs so
// the Node script can import it without a build step.

import sharp from "sharp";

// Candidate encodings. Note: sharp's `effort`, `quality`, `colours` and
// `dither` options imply palette mode, which quantizes; the palette candidate
// is only kept when the pixel check below proves it exact (≤256 colours).
const CANDIDATES = [
  { compressionLevel: 9, adaptiveFiltering: false },
  { compressionLevel: 9, adaptiveFiltering: true },
  { compressionLevel: 9, palette: true, colours: 256, dither: 0, effort: 10 },
];

function rgba(input) {
  return sharp(input).ensureAlpha().raw().toBuffer();
}

/**
 * Returns the smallest re-encoding of `input` that decodes to exactly the
 * same RGBA pixels, or null when none is smaller or the PNG must not be
 * touched: not 8 bits per channel (sharp writes 8-bit), or carrying an ICC
 * profile / EXIF rotation (sharp strips metadata, and dropping either
 * changes how browsers display it even with identical decoded pixels).
 */
export async function optimizePngLossless(input) {
  const { format, depth, hasProfile, orientation } =
    await sharp(input).metadata();
  if (format !== "png" || depth !== "uchar") return null;
  if (hasProfile || (orientation && orientation !== 1)) return null;

  const original = await rgba(input);
  let best = null;
  for (const options of CANDIDATES) {
    const output = await sharp(input).png(options).toBuffer();
    if (output.length >= (best ?? input).length) continue;
    if (!(await rgba(output)).equals(original)) continue;
    best = output;
  }
  return best;
}
