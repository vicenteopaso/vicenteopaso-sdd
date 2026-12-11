import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { pricing } from "@/content/pricing";

// The price table in docs/specs/consulting-packages/spec.md (PKG-01) is
// documentation, not a source: pricing.ts is (CONT-02). This keeps the two
// from drifting apart, so a price change cannot land in one and not the other.

const spec = readFileSync(
  path.join(__dirname, "../../../../docs/specs/consulting-packages/spec.md"),
  "utf8",
);

const amount = (cell: string) => Number(cell.replace(/[^0-9]/g, ""));

// Rows look like: | Name (`id`, new) | 4 days | €2,500 | €3,500 | $4,500 | Yes |
const rows = spec
  .split("\n")
  .map((line) => line.match(/^\s*\|.*`([a-z0-9-]+)`.*\|\s*$/))
  .filter((match): match is RegExpMatchArray => match !== null)
  .map((match) => {
    const cells = match[0]
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim());
    return {
      id: match[1],
      effort: cells[1],
      es: amount(cells[2]),
      eu: amount(cells[3]),
      us: amount(cells[4]),
      isPublic: cells[5].startsWith("Yes"),
    };
  });

describe("spec price table (PKG-01) matches pricing.ts", () => {
  it("lists the engagements the spec changed", () => {
    expect(rows.map((row) => row.id)).toEqual([
      "workshop-half-day",
      "workshop",
      "design-system-audit",
      "tech-due-diligence",
    ]);
  });

  it.each(rows)("$id", (row) => {
    const engagement = pricing.engagements.find(({ id }) => id === row.id);
    expect(engagement, `${row.id} is in pricing.ts`).toBeDefined();
    if (!engagement) return;
    expect({
      es: engagement.prices.es,
      eu: engagement.prices.eu,
      us: engagement.prices.us,
    }).toEqual({
      es: { kind: "fixed", amount: row.es },
      eu: { kind: "fixed", amount: row.eu },
      us: { kind: "fixed", amount: row.us },
    });
    expect(engagement.publicPrice).toBe(row.isPublic);
    expect(engagement.effort).toEqual({
      kind: "days",
      days: Number(row.effort.replace(/\D/g, "")),
    });
  });
});
