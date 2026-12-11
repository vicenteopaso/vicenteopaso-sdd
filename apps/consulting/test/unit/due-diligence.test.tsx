import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  DueDiligencePage,
  dueDiligenceSectionIds,
} from "@/app/components/due-diligence/DueDiligencePage";
import { content, dueDiligenceView } from "@/content";
import { booking } from "@/content/site";

// The due diligence page (DD-02 to DD-04 in
// docs/specs/consulting-packages/spec.md).

describe("DueDiligencePage", () => {
  it.each(["en", "es"] as const)(
    "/%s: one h1, then an h2 per section in order (DD-02)",
    (locale) => {
      const copy = content(locale).dueDiligence;
      const { container } = render(<DueDiligencePage locale={locale} />);
      expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
        `${copy.hero.heading.lead}${copy.hero.heading.accent}`,
      );
      expect(
        screen
          .getAllByRole("heading", { level: 2 })
          .map((heading) => heading.textContent),
      ).toEqual([
        copy.covers.heading,
        copy.outOfScope.heading,
        copy.process.heading,
        copy.price.heading,
        copy.faq.heading,
        `${copy.contact.heading.lead}${copy.contact.heading.accent}`,
      ]);
      expect(
        [...container.querySelectorAll("section[id]")].map(
          (section) => section.id,
        ),
      ).toEqual(Object.values(dueDiligenceSectionIds));
    },
  );

  it("uses a list per section and a description list for the FAQ", () => {
    const copy = content("en").dueDiligence;
    const { container } = render(<DueDiligencePage locale="en" />);
    expect(container.querySelectorAll("#covers dl dt")).toHaveLength(
      copy.covers.items.length,
    );
    expect(container.querySelectorAll("#out-of-scope ul li")).toHaveLength(
      copy.outOfScope.items.length,
    );
    expect(container.querySelectorAll("#how-it-works ol > li")).toHaveLength(
      copy.process.steps.length,
    );
    expect(container.querySelectorAll("#faq dl dt")).toHaveLength(
      copy.faq.items.length,
    );
  });

  it.each([
    ["en", /one company.*one product.*one engineering team.*3 repositories/i],
    ["es", /una empresa.*un producto.*un equipo de ingeniería.*3 repositorios/i],
  ] as const)(
    "/%s: the price states how much it covers (DD-08)",
    (locale, covers) => {
      const { container } = render(<DueDiligencePage locale={locale} />);
      expect(container.querySelector("#price")).toHaveTextContent(covers);
    },
  );

  it("shows the price from pricing.ts, not from the copy (DD-03)", () => {
    const { container } = render(<DueDiligencePage locale="en" />);
    expect(
      container.querySelector('[data-price="tech-due-diligence"]'),
    ).toHaveTextContent(dueDiligenceView("en").price);
    expect(dueDiligenceView("en").price).toBe("from €2,500");
  });

  it("books the discovery call, tagged with the page, and shows the email (DD-04)", () => {
    render(<DueDiligencePage locale="es" />);
    const copy = content("es").dueDiligence;
    const contact = screen.getByRole("region", {
      name: `${copy.contact.heading.lead}${copy.contact.heading.accent}`,
    });
    const button = within(contact).getByRole("link", {
      name: copy.contact.bookCta,
    });
    const href = new URL(button.getAttribute("href") ?? "");
    expect(`${href.origin}${href.pathname}`).toBe(booking.discovery.es);
    expect(href.searchParams.get("utm_medium")).toBe("dueDiligence");
    expect(
      within(contact).getByRole("link", { name: /vicente@opa\.so/ }),
    ).toHaveAttribute("href", "mailto:vicente@opa.so");
  });

  it("links back to the landing page's engagements", () => {
    render(<DueDiligencePage locale="en" />);
    expect(
      screen.getByRole("link", {
        name: content("en").dueDiligence.hero.backLink,
      }),
    ).toHaveAttribute("href", "/en#services");
  });
});
