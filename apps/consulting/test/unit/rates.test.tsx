import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LandingPage } from "@/app/components/landing/LandingPage";
import { RateCard } from "@/app/components/rates/RateCard";
import * as contentModule from "@/content";
import { site } from "@/content/site";
import { bookingHref } from "@/lib/cal";

const rates = contentModule.content("en").rates;

afterEach(() => {
  vi.restoreAllMocks();
});

/** Switch the partner rate off the way pricing.ts would (CONT-04). */
function partnerRateOff() {
  const groups = contentModule.rateCardGroups("en").map((group) => ({
    ...group,
    rows: group.rows.map((row) => ({ ...row, partner: null })),
  }));
  const rows = contentModule
    .landingEngagements("en")
    .map((row) => ({ ...row, partnerTag: null }));
  vi.spyOn(contentModule, "partnerRateView").mockReturnValue(null);
  vi.spyOn(contentModule, "rateCardGroups").mockReturnValue(groups);
  vi.spyOn(contentModule, "landingEngagements").mockReturnValue(rows);
}

describe("RateCard", () => {
  it("renders the reference's sections in order (PAGE-02)", () => {
    const { container } = render(<RateCard locale="en" />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Fixed scope. Fixed price.",
    );
    const sections = [...container.querySelectorAll("section")].map(
      (section) => section.id || section.getAttribute("aria-label"),
    );
    expect(sections).toEqual([null, rates.table.label, "terms"]);
  });

  it("states the validity and currency in a description list", () => {
    const { container } = render(<RateCard locale="en" />);
    const facts = [...container.querySelectorAll(".c-facts dt")].map(
      (dt) => `${dt.textContent}: ${dt.nextElementSibling?.textContent}`,
    );
    expect(facts).toEqual([
      `VALID UNTIL: ${contentModule.rateCardValidUntil("en")}`,
      `CURRENCY: ${rates.hero.currency.value}`,
    ]);
  });

  it("puts the prices in a table, in a focusable, named scroll box (PAGE-03, PAGE-04)", () => {
    render(<RateCard locale="en" />);
    const region = screen.getByRole("region", { name: rates.table.label });
    expect(region).toHaveAttribute("tabindex", "0");
    const table = within(region).getByRole("table", {
      name: rates.table.label,
    });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((th) => th.textContent),
    ).toEqual(["ENGAGEMENT", "EFFORT", "SPAIN", "EU / UK", "US"]);
    expect(
      [...table.querySelectorAll('th[scope="rowgroup"]')].map(
        (th) => th.textContent,
      ),
    ).toEqual(Object.values(rates.table.groups));
    // 11 engagements, the partner rate inside the AX Audit row.
    expect(table.querySelectorAll('th[scope="row"]')).toHaveLength(13);
  });

  it("marks the free Health Check", () => {
    const { container } = render(<RateCard locale="en" />);
    const free = container.querySelectorAll(
      '[data-engagement="health-check"] .c-free',
    );
    expect([...free].map((cell) => cell.textContent)).toEqual([
      "Free",
      "Free",
      "Free",
    ]);
  });

  it("shows the partner rate in the AX Audit row, original prices struck out", () => {
    const { container } = render(<RateCard locale="en" />);
    const rows = container.querySelectorAll("[data-partner-row]");
    expect(rows).toHaveLength(1);
    const row = rows[0];
    expect(row).toHaveAttribute("data-engagement", "ax-audit");
    expect(row).toHaveTextContent("PARTNER RATE −35%");
    expect(row).toHaveTextContent("Agent-Readiness (AX) Audit");
    expect(row).toHaveTextContent("1 team, up to 3 repos, 2 weeks");
    expect(row).toHaveTextContent("Limited places each quarter. See terms.");
    expect(row).not.toHaveTextContent("AX Audit, partner rate");
    expect(
      [...(row?.querySelectorAll("s") ?? [])].map((s) => s.textContent),
    ).toEqual(["€3,900", "€6,000", "$8,000"]);
    expect(
      [...(row?.querySelectorAll(".c-now") ?? [])].map((s) => s.textContent),
    ).toEqual(["€2,500", "€3,900", "$5,200"]);
    // One row per engagement: no separate partner row.
    expect(
      container.querySelectorAll('[data-engagement="ax-audit"]'),
    ).toHaveLength(1);
  });

  it("lists the terms in the reference's order (D-09)", () => {
    const { container } = render(<RateCard locale="en" />);
    expect(
      [...container.querySelectorAll("#terms dt")].map((dt) => dt.textContent),
    ).toEqual(["PAYMENT", "PARTNER RATE", "TIER", "ON-SITE", "ACCESS", "IP"]);
    expect(container.querySelectorAll("[data-partner-term] li")).toHaveLength(
      contentModule.content("en").partnerTerms.length,
    );
  });

  it("books a discovery call, with the email beside it (BOOK-01, BOOK-06)", () => {
    render(<RateCard locale="en" />);
    expect(screen.getByRole("link", { name: rates.cta.book })).toHaveAttribute(
      "href",
      bookingHref("rates", "en"),
    );
    expect(screen.getByRole("link", { name: site.email })).toHaveAttribute(
      "href",
      site.mailto,
    );
  });

  it("renders the Spanish copy on a Spanish page (ES-01)", () => {
    const { container } = render(<RateCard locale="es" />);
    expect(container.firstElementChild).not.toHaveAttribute("lang");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Alcance cerrado. Precio cerrado.",
    );
  });
});

describe("partner rate switched off (CONT-04)", () => {
  it.each([
    ["the rate card", () => <RateCard locale="en" />],
    ["the landing page", () => <LandingPage locale="en" />],
  ])("leaves no partner element on %s", (_, page) => {
    partnerRateOff();
    const { container } = render(page());
    expect(container.textContent).not.toMatch(
      /PARTNER RATE|partner rate|Case-study|case study/,
    );
    expect(
      container.querySelector(
        "[data-partner-row], [data-partner-term], #partner-terms, s",
      ),
    ).toBeNull();
  });
});
