import { describe, expect, it } from "vitest";

import {
  routeOf,
  unexpectedSharpTraces,
} from "../../scripts/check-function-traces.mjs";

describe("check-function-traces", () => {
  it("names the route of each trace file", () => {
    expect(routeOf("app/[lang]/cv/page.js.nft.json")).toBe("/[lang]/cv");
    expect(routeOf("app/[lang]/opengraph-image/route.js.nft.json")).toBe(
      "/[lang]/opengraph-image",
    );
    expect(routeOf("app/page.js.nft.json")).toBe("/");
    expect(routeOf("app\\api\\contact\\route.js.nft.json")).toBe(
      "/api/contact",
    );
  });

  it("flags every route that traces sharp or its libvips binaries", () => {
    const repo = "/repo/node_modules/.pnpm";
    const result = unexpectedSharpTraces([
      {
        route: "/[lang]/privacy-policy",
        files: [
          `${repo}/sharp@0.35.5/node_modules/sharp/lib/index.js`,
          `${repo}/@img+sharp-libvips-linux-x64@1.3.0/node_modules/@img/sharp-libvips-linux-x64/lib/libvips-cpp.so`,
          `${repo}/next@16.4.6/node_modules/next/dist/server/next.js`,
        ],
      },
      {
        route: "/[lang]/opengraph-image",
        files: ["/repo/apps/opa-so/node_modules/sharp"],
      },
      {
        route: "/api/contact",
        files: [`${repo}/@img+colour@1.1.0/node_modules/@img/colour/index.cjs`],
      },
    ]);

    expect(result).toEqual([
      {
        route: "/[lang]/privacy-policy",
        files: [
          `${repo}/sharp@0.35.5/node_modules/sharp/lib/index.js`,
          `${repo}/@img+sharp-libvips-linux-x64@1.3.0/node_modules/@img/sharp-libvips-linux-x64/lib/libvips-cpp.so`,
        ],
      },
      {
        route: "/[lang]/opengraph-image",
        files: ["/repo/apps/opa-so/node_modules/sharp"],
      },
    ]);
  });
});
