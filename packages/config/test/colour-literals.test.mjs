import { globSync, readFileSync } from "node:fs";
import path from "node:path";

import { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import {
  COLOUR_LITERAL,
  noColourLiterals,
} from "../eslint-colour-literals.mjs";

// Colour values live only in packages/tokens (spec PAGE-05, ADR-0007).

const root = path.resolve("/repo");
const file = (...parts) => path.join(root, ...parts);

function lint(filename, code) {
  const linter = new Linter({ cwd: root });
  return linter
    .verify(
      code,
      [
        {
          files: ["**/*.{js,mjs,jsx}"],
          languageOptions: {
            parserOptions: { ecmaFeatures: { jsx: true } },
          },
          plugins: {
            opaso: { rules: { "no-colour-literals": noColourLiterals } },
          },
          rules: {
            "opaso/no-colour-literals": ["error", { repoRoot: root }],
          },
        },
      ],
      filename,
    )
    .map((m) => m.message);
}

describe("COLOUR_LITERAL", () => {
  it.each([
    "#fff",
    "#FFFF",
    "#0d0c0a",
    "#0d0c0a80",
    "color: #b3141c;",
    "rgb(0, 0, 0)",
    "rgba(15, 23, 42, 0.35)",
    "hsl(0 0% 0%)",
    "HSLA(0, 0%, 0%, .5)",
  ])("matches %s", (text) => {
    expect(COLOUR_LITERAL.test(text)).toBe(true);
  });

  it.each([
    "#main-content",
    "#contact",
    "/en#about",
    "#fffff",
    "&#123;",
    "border-radius: 9999px",
    "var(--v3-accent)",
    "background-color(red)",
  ])("ignores %s", (text) => {
    expect(COLOUR_LITERAL.test(text)).toBe(false);
  });
});

describe("opaso/no-colour-literals", () => {
  const appFile = file("apps", "opa-so", "app", "x.jsx");

  it("reports colour literals in strings, templates and JSX text", () => {
    expect(
      lint(
        appFile,
        `const a = "#0d0c0a";
         const b = \`color: rgba(0, 0, 0, \${0.5})\`;
         const c = <p>hsl(0 0% 0%)</p>;`,
      ),
    ).toHaveLength(3);
  });

  it("names the literal and the token sources in the message", () => {
    expect(lint(appFile, `const a = "#fff";`)[0]).toMatch(
      /'#fff'.*@opaso\/tokens/,
    );
  });

  it("allows tokens, anchors and ids", () => {
    expect(
      lint(
        appFile,
        `const a = "var(--v3-accent)";
         const b = <a href="#main-content">Skip</a>;
         const c = "/en#contact";`,
      ),
    ).toEqual([]);
  });

  it("allows colour values inside packages/tokens only", () => {
    const code = `export const ink = "#0c0b09";`;
    expect(lint(file("packages", "tokens", "src", "index.js"), code)).toEqual(
      [],
    );
    expect(lint(file("packages", "ui", "src", "index.js"), code)).toHaveLength(
      1,
    );
  });
});

describe("CSS outside packages/tokens", () => {
  const repoRoot = path.resolve(import.meta.dirname, "../../..");
  const cssFiles = globSync("{apps,packages}/*/**/*.css", {
    cwd: repoRoot,
    exclude: (name) =>
      ["node_modules", ".next", "coverage", ".turbo"].includes(
        path.basename(name),
      ),
  }).filter((name) => !name.startsWith(path.join("packages", "tokens")));

  it("finds the app and package stylesheets", () => {
    expect(cssFiles.length).toBeGreaterThan(0);
  });

  it.each(cssFiles)("%s has no colour literals", (name) => {
    const css = readFileSync(path.join(repoRoot, name), "utf8").replace(
      /\/\*[\s\S]*?\*\//g,
      "",
    );
    const hits = css
      .split("\n")
      .map((line, i) => [i + 1, line])
      .filter(([, line]) => COLOUR_LITERAL.test(line))
      .map(([n, line]) => `${n}: ${line.trim()}`);
    expect(hits).toEqual([]);
  });
});
