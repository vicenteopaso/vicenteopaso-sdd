import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LandingPage } from "@/app/components/landing/LandingPage";
import * as contentModule from "@/content";

const home = contentModule.content("en").home;

afterEach(() => {
  vi.restoreAllMocks();
});

describe("LandingPage", () => {
  it("renders every section of the reference in order (PAGE-01)", () => {
    const { container } = render(<LandingPage locale="en" />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const ids = [...container.querySelectorAll("section")].map(
      (section) => section.id || section.getAttribute("aria-label"),
    );
    expect(ids).toEqual([
      null, // hero, named by its h1
      home.figures.label,
      "problem",
      "practices",
      "services",
      "process",
      "proof",
      "faq",
      "contact",
    ]);
  });

  it("uses lists, a table and description lists (PAGE-03)", () => {
    const { container } = render(<LandingPage locale="en" />);
    const table = screen.getByRole("table", {
      name: home.engagements.heading,
    });
    expect(table.querySelectorAll('th[scope="row"]')).toHaveLength(10);
    expect(
      [...table.querySelectorAll('th[scope="rowgroup"]')].map(
        (th) => th.textContent,
      ),
    ).toEqual([
      home.engagements.groups.startHere,
      home.engagements.groups.then,
    ]);
    expect(within(table).getAllByRole("columnheader")).toHaveLength(4);
    expect(container.querySelectorAll("#process ol > li")).toHaveLength(4);
    expect(container.querySelectorAll("#faq dl dt")).toHaveLength(5);
    expect(container.querySelectorAll("#proof dl dt")).toHaveLength(6);
  });

  it("shows the partner tag, terms and contact note while the rate is on", () => {
    const { container } = render(<LandingPage locale="en" />);
    expect(screen.getByText("PARTNER RATE −35%")).toBeInTheDocument();
    expect(container.querySelector("#partner-terms")).not.toBeNull();
    expect(screen.getByText(home.contact.partnerNote.lead)).toBeInTheDocument();
  });

  it("shows no part of the partner rate when it is off (CONT-04)", () => {
    const rows = contentModule
      .landingEngagements("en")
      .map((row) => ({ ...row, partnerTag: null }));
    vi.spyOn(contentModule, "partnerRateView").mockReturnValue(null);
    vi.spyOn(contentModule, "landingEngagements").mockReturnValue(rows);
    const { container } = render(<LandingPage locale="en" />);
    expect(container.textContent).not.toMatch(/PARTNER RATE|Case-study/);
    expect(container.querySelector("#partner-terms")).toBeNull();
  });

  it("marks the English copy on a Spanish page", () => {
    const { container } = render(<LandingPage locale="es" />);
    expect(container.firstElementChild).toHaveAttribute("lang", "en");
  });

  it("leaves the language to the page when the copy matches", () => {
    const { container } = render(<LandingPage locale="en" />);
    expect(container.firstElementChild).not.toHaveAttribute("lang");
  });
});
