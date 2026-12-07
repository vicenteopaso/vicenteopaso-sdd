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
    rows: group.rows.filter((row) => row.kind === "engagement"),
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
    // 11 engagements plus the partner row.
    expect(table.querySelectorAll('th[scope="row"]')).toHaveLength(12);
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

  it("shows the partner row with struck-out original prices", () => {
    const { container } = render(<RateCard locale="en" />);
    const row = container.querySelector("[data-partner-row]");
    expect(row?.previousElementSibling).toHaveAttribute(
      "data-engagement",
      "ax-audit",
    );
    expect(row).toHaveTextContent("PARTNER RATE −35%");
    expect(row).toHaveTextContent("AX Audit, partner rate");
    expect(row?.querySelectorAll("s")).toHaveLength(3);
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

  it("marks the English copy on a Spanish page", () => {
    const { container } = render(<RateCard locale="es" />);
    expect(container.firstElementChild).toHaveAttribute("lang", "en");
  });

  it("leaves the language to the page when the copy matches", () => {
    const { container } = render(<RateCard locale="en" />);
    expect(container.firstElementChild).not.toHaveAttribute("lang");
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
