#!/usr/bin/env node
// Decides whether a pull request changes anything CI has to build or test
// (ADR-0005). A PR that only touches documentation skips the heavy jobs;
// a skipped job counts as passing for the required checks.
//
// Usage (CI): the PR's changed file paths on stdin, one per line. Prints
// `code=true` or `code=false` for $GITHUB_OUTPUT. Runs with plain Node, so the
// job needs no `pnpm install`.
//
// Fails closed: an empty or truncated list means "code changed".

import { pathToFileURL } from "node:url";

/** Paths nothing builds, tests or deploys from. */
export const DOCS_ONLY_PATTERNS = [
  /^docs\//,
  /^[^/]+\.md$/, // root README, CHANGELOG, CLAUDE.md, ...
  /^(apps|packages)\/[^/]+\/(README|CHANGELOG)\.md$/,
  /^\.github\/[^/]+\.md$/, // PR template, Copilot instructions
  /^\.github\/ISSUE_TEMPLATE\//,
  /^known-unknowns\/.+\.md$/, // KU Cards ledger: a PR's answers about itself
  /^LICENSE$/,
  /^LICENSE\.[a-z]+$/,
];

// GitHub's "list pull request files" API stops at 3000 files.
export const API_FILE_LIMIT = 3000;

/** True when at least one changed file is not documentation. */
export function hasCodeChanges(files) {
  const paths = files.map((file) => file.trim()).filter(Boolean);
  if (paths.length === 0 || paths.length >= API_FILE_LIMIT) return true;
  return paths.some(
    (file) => !DOCS_ONLY_PATTERNS.some((pattern) => pattern.test(file)),
  );
}

async function main() {
  let input = "";
  for await (const chunk of process.stdin) input += chunk;
  const files = input.split("\n");
  const code = hasCodeChanges(files);
  console.error(
    code
      ? "Code changes found: running the full checks."
      : "Documentation-only change: skipping build and test jobs.",
  );
  console.log(`code=${code}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
