#!/usr/bin/env node

/**
 * Lossless image optimizer for committed assets.
 *
 * - Re-encodes PNGs with lib/png-optimize.mjs (the encoder
 *   lib/png-compression.ts also applies to generated OG thumbnails): the
 *   smallest encoding that decodes to exactly the same RGBA pixels wins;
 *   16-bit PNGs and PNGs with an ICC profile or EXIF rotation are skipped.
 * - JPEG/WebP/SVG are left alone: re-encoding them is lossy or needs other
 *   tooling, and next/image already serves raster images as resized WebP.
 *
 * Usage:
 *   node scripts/optimize-images.mjs [files...]   optimize the given files
 *                                                 (lint-staged passes staged
 *                                                 images), or all of public/
 *   node scripts/optimize-images.mjs --check      report, write nothing; exit 1
 *                                                 if any image can shrink
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { optimizePngLossless } from "../lib/png-optimize.mjs";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const SUPPORTED = new Set([".png"]);
// Ignore savings too small to be worth a diff (re-encoding noise).
const MIN_SAVED_BYTES = 512;
const MIN_SAVED_RATIO = 0.01;

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

/** Returns { before, after, buffer } when the file can shrink losslessly, else null. */
export async function optimizePng(input) {
  const output = await optimizePngLossless(input);
  if (!output) return null;
  const saved = input.length - output.length;
  if (saved < MIN_SAVED_BYTES || saved / input.length < MIN_SAVED_RATIO) {
    return null;
  }
  return { before: input.length, after: output.length, buffer: output };
}

async function main() {
  const args = process.argv.slice(2);
  const check = args.includes("--check");
  const fileArgs = args.filter((a) => !a.startsWith("--"));
  const files = (
    fileArgs.length
      ? fileArgs.map((f) => path.resolve(f))
      : walk(path.join(repoRoot, "public"))
  ).filter((f) => SUPPORTED.has(path.extname(f).toLowerCase()));

  let shrinkable = 0;
  let savedTotal = 0;
  for (const file of files) {
    const rel = path.relative(repoRoot, file);
    let result;
    try {
      result = await optimizePng(fs.readFileSync(file));
    } catch (error) {
      console.error(`[optimize-images] could not process ${rel}:`, error);
      process.exitCode = 1;
      continue;
    }
    if (!result) continue;

    shrinkable++;
    savedTotal += result.before - result.after;
    const pct = (
      ((result.before - result.after) / result.before) *
      100
    ).toFixed(1);
    console.log(
      `${check ? "could shrink" : "optimized"} ${rel}: ${result.before} -> ${result.after} bytes (-${pct}%)`,
    );
    if (!check) fs.writeFileSync(file, result.buffer);
  }

  console.log(
    `[optimize-images] ${files.length} checked, ${shrinkable} ${check ? "can be optimized" : "optimized"}, ${savedTotal} bytes ${check ? "to save" : "saved"}.`,
  );
  if (check && shrinkable > 0) {
    console.error("Run `pnpm images:optimize` and commit the result.");
    process.exitCode = 1;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
