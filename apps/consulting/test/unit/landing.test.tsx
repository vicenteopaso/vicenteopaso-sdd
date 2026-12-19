import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LandingPage } from "@/app/components/landing/LandingPage";
import * as contentModule from "@/content";

const home = contentModule.content("en").home;

afterEach(() => {
  vi.restoreAllMocks();
});

describe("LandingPage", () => {
  it("gives every plain contact link the shared hover class", () => {
    const { container } = render(<LandingPage locale="en" />);
    const links = container.querySelectorAll(".c-contact-links a:not(.v3-btn)");
    expect(links).toHaveLength(3); // email, LinkedIn, GitHub
    for (const link of links) {
      expect(link).toHaveClass("v3-hover-link");
    }
  });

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
    expect(table.querySelectorAll('th[scope="row"]')).toHaveLength(12);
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
    expect(container.querySelectorAll("#faq dl dt")).toHaveLength(6);
    expect(container.querySelectorAll("#proof dl dt")).toHaveLength(6);
  });

  it("links the due diligence row to its page, and no other row (DD-05)", () => {
    render(<LandingPage locale="es" />);
    const table = screen.getByRole("table", {
      name: contentModule.content("es").home.engagements.heading,
    });
    const links = within(table).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/es/due-diligence",
    ]);
    expect(links[0]).toHaveTextContent(
      contentModule.content("es").engagementNames["tech-due-diligence"],
    );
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

  it("renders the Spanish copy on a Spanish page (ES-01)", () => {
    const { container } = render(<LandingPage locale="es" />);
    expect(container.firstElementChild).not.toHaveAttribute("lang");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Ingeniería nativa de IA, gobernada.",
    );
  });
});
