#!/usr/bin/env node
// Fails the build check when any server function's file trace includes sharp
// (and its ~20 MB libvips binary), and prints each function's traced size.
//
// Every traced file is stored in every deployment that Vercel keeps, so a
// large native dependency in functions that never use it multiplies the
// project's Function storage. sharp only compresses the Open Graph images,
// which are prerendered at build time; next.config.mjs excludes it from
// every trace.
//
// Usage: node scripts/check-function-traces.mjs   (after `next build`)

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

/** Traced files that belong to sharp or its prebuilt libvips binaries. */
export const SHARP_FILES = /node_modules\/(\.pnpm\/)?(sharp|@img[+/]sharp)/;

/** Route of a trace file, e.g. "app/[lang]/cv/page.js.nft.json" → "/[lang]/cv". */
export function routeOf(traceFile) {
  const route = traceFile
    .replace(/\\/g, "/")
    .replace(/^app/, "")
    .replace(/\/(page|route)\.js\.nft\.json$/, "");
  return route === "" ? "/" : route;
}

/**
 * Routes whose trace contains sharp.
 *
 * @param {{ route: string, files: string[] }[]} traces
 * @returns {{ route: string, files: string[] }[]}
 */
export function unexpectedSharpTraces(traces) {
  return traces
    .map(({ route, files }) => ({
      route,
      files: files.filter((file) => SHARP_FILES.test(file.replace(/\\/g, "/"))),
    }))
    .filter(({ files }) => files.length > 0);
}

function readTraces(serverDir) {
  const appDir = path.join(serverDir, "app");
  const traces = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (
        /\/(page|route)\.js\.nft\.json$/.test(full.replace(/\\/g, "/"))
      ) {
        const { files } = JSON.parse(fs.readFileSync(full, "utf8"));
        traces.push({
          route: routeOf(path.relative(serverDir, full)),
          files: files.map((file) => path.resolve(path.dirname(full), file)),
        });
      }
    }
  };
  walk(appDir);
  return traces;
}

function main() {
  const serverDir = path.resolve(".next/server");
  if (!fs.existsSync(serverDir)) {
    console.error("No .next/server directory: run `next build` first.");
    process.exit(1);
  }

  const traces = readTraces(serverDir);
  const sizes = traces
    .map(({ route, files }) => ({
      route,
      bytes: files.reduce((sum, file) => {
        try {
          return sum + fs.statSync(file).size;
        } catch {
          // A traced file missing locally adds nothing to the measurement.
          return sum;
        }
      }, 0),
    }))
    .sort((a, b) => b.bytes - a.bytes);
  for (const { route, bytes } of sizes) {
    console.log(`${(bytes / 1e6).toFixed(1).padStart(6)} MB  ${route}`);
  }

  const problems = unexpectedSharpTraces(traces);
  if (problems.length > 0) {
    console.error(
      `\nsharp is traced into ${problems.length} route(s); no deployed function uses it:`,
    );
    for (const { route, files } of problems) {
      console.error(`  ${route} (${files.length} files)`);
    }
    console.error(
      "\nKeep sharp behind the lazy loader in lib/png-optimize.mjs and the " +
        "outputFileTracingExcludes entry in next.config.mjs.",
    );
    process.exit(1);
  }
  console.log("\nOK: no function traces sharp.");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main();
}
