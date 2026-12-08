import { LEGAL_SLUGS, loadLegalPage } from "@opaso/legal";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/font/local", () => ({
  default: () => ({ variable: "font-dm-sans" }),
}));

import { LegalPage, legalPageMetadata } from "@/app/components/legal/LegalPage";

const cases = LEGAL_SLUGS.flatMap((slug) => [
  ["en", slug] as const,
  ["es", slug] as const,
]);

describe("legal pages on consulting.opa.so (OPA-05)", () => {
  it("sets the headings in opa.so's DM Sans", () => {
    const { container } = render(
      <LegalPage slug="cookie-policy" locale="en" />,
    );
    expect(container.firstElementChild).toHaveClass("c-legal", "font-dm-sans");
  });

  it.each(cases)("%s/%s renders the shared text", (locale, slug) => {
    const { data } = loadLegalPage(locale, slug);
    render(<LegalPage slug={slug} locale={locale} />);
    expect(
      screen.getByRole("heading", { level: 1, name: data.title }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 }).length).toBeGreaterThan(
      1,
    );
  });

  it.each(["en", "es"] as const)(
    "renders the %s cookie lists as tables, not pipe text",
    (locale) => {
      const { container } = render(
        <LegalPage slug="cookie-policy" locale={locale} />,
      );
      const tables = screen.getAllByRole("table");
      expect(tables.length).toBeGreaterThanOrEqual(2);
      for (const table of tables) {
        expect(
          within(table).getAllByRole("columnheader").length,
        ).toBeGreaterThanOrEqual(3);
      }
      expect(container.textContent).not.toMatch(/\|\s*-{3,}/);
    },
  );

  it("links between the legal pages on this domain", () => {
    render(<LegalPage slug="cookie-policy" locale="en" />);
    const privacy = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href") === "/en/privacy-policy");
    expect(privacy.length).toBeGreaterThan(0);
  });

  it.each(cases)(
    "%s/%s takes its title from the text and points canonical at opa.so",
    (locale, slug) => {
      const { data } = loadLegalPage(locale, slug);
      const metadata = legalPageMetadata(slug, locale);
      expect(metadata.title).toBe(data.title);
      expect(metadata.description).toBe(data.description);
      expect(metadata.alternates?.canonical).toBe(
        `https://opa.so/${locale}/${slug}`,
      );
      expect(metadata.openGraph?.url).toBe(`/${locale}/${slug}`);
    },
  );
});
