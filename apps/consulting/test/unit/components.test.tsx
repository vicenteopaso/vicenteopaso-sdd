import { LocaleProvider } from "@opaso/ui";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ConsultingFooter } from "@/app/components/ConsultingFooter";
import { ConsultingHeader } from "@/app/components/ConsultingHeader";
import { content } from "@/content";
import { localeFromParam, uiStrings } from "@/lib/i18n";
import { landingSectionIds } from "@/lib/landing";

import { navigation } from "../setup-vitest";

function inLocale(locale: "en" | "es", ui: ReactNode) {
  navigation.pathname = `/${locale}`;
  return render(<LocaleProvider initialLocale={locale}>{ui}</LocaleProvider>);
}

describe("ConsultingHeader", () => {
  it.each(["en", "es"] as const)(
    "renders the shared shell with the %s labels",
    (locale) => {
      const t = uiStrings(locale);
      inLocale(locale, <ConsultingHeader />);

      expect(
        screen.getByRole("link", { name: "consulting.opa.so" }),
      ).toHaveAttribute("href", `/${locale}`);
      const nav = screen.getByRole("navigation", { name: t.mainNav });
      const opaso = within(nav).getByRole("link", { name: "opa.so ↗" });
      expect(opaso).toHaveAttribute("href", `https://opa.so/${locale}`);
      expect(opaso).toHaveClass("c-upper");
      expect(
        screen.getByRole("button", { name: t.highContrast }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: t.themeToggle }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", {
          name: (name) => name.startsWith(`${t.switchLanguage}:`),
        }),
      ).toBeInTheDocument();
    },
  );
});

describe("ConsultingHeader content per page", () => {
  const { home } = content("en");

  it("links the landing page's sections and shows where the practice works", () => {
    inLocale("en", <ConsultingHeader />);
    const nav = screen.getByRole("navigation", {
      name: uiStrings("en").mainNav,
    });
    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      [home.header.nav.practices, "#practices"],
      [home.header.nav.engagements, "#services"],
      [home.header.nav.process, "#process"],
      [home.header.nav.contact, "#contact"],
      ["opa.so ↗", "https://opa.so/en"],
    ]);
    // The leading dot is red decoration, hidden from screen readers.
    const meta = document.querySelector(".v3-nav-meta");
    expect(meta).toHaveTextContent(home.header.location);
    expect(meta?.querySelector(".c-nav-dot")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("splits the wordmark: consulting, a red dot, opa.so muted", () => {
    inLocale("en", <ConsultingHeader />);
    const wordmark = screen.getByRole("link", { name: "consulting.opa.so" });
    expect(wordmark.querySelector(".c-wordmark-dot")).toHaveTextContent(".");
    expect(wordmark.querySelector(".c-wordmark-sub")).toHaveTextContent(
      "opa.so",
    );
  });

  it("shows the unlisted badge and no section links on the rate card", () => {
    navigation.pathname = "/es/rates";
    render(
      <LocaleProvider initialLocale="es">
        <ConsultingHeader />
      </LocaleProvider>,
    );
    const nav = screen.getByRole("navigation", {
      name: uiStrings("es").mainNav,
    });
    expect(
      within(nav)
        .getAllByRole("link")
        .map((l) => l.textContent),
    ).toEqual(["opa.so ↗"]);
    expect(
      screen.getByText(content("es").rates.header.badge),
    ).toBeInTheDocument();
    expect(document.querySelector(".c-nav-dot")).toBeNull();
  });

  it.each(["/en/cookie-policy", "/es/privacy-policy"])(
    "links the legal page %s's section links back to the landing page",
    (pathname) => {
      navigation.pathname = pathname;
      const locale = localeFromParam(pathname.split("/")[1] ?? "en");
      render(
        <LocaleProvider initialLocale={locale}>
          <ConsultingHeader />
        </LocaleProvider>,
      );
      const nav = screen.getByRole("navigation", {
        name: uiStrings(locale).mainNav,
      });
      const { nav: labels } = content(locale).home.header;
      expect(
        within(nav)
          .getAllByRole("link")
          .map((l) => [l.textContent, l.getAttribute("href")]),
      ).toEqual([
        [labels.practices, `/${locale}#${landingSectionIds.practices}`],
        [labels.engagements, `/${locale}#${landingSectionIds.engagements}`],
        [labels.process, `/${locale}#${landingSectionIds.process}`],
        [labels.contact, `/${locale}#${landingSectionIds.contact}`],
        ["opa.so ↗", `https://opa.so/${locale}`],
      ]);
      // No landing section is on screen, so none is the current location.
      expect(
        within(nav).queryByRole("link", { current: "location" }),
      ).toBeNull();
      expect(
        screen.getByText(content(locale).home.header.location.slice(2)),
      ).toBeInTheDocument();
    },
  );
});

describe("ConsultingHeader marks the section being read", () => {
  const tops: Record<string, number> = {};
  const root = document.documentElement;

  /** Landing sections whose tops sit at the given distance from the viewport top. */
  function sections(positions: Record<string, number>) {
    Object.assign(tops, positions);
    for (const id of Object.keys(positions)) {
      const section = document.createElement("section");
      section.id = id;
      section.getBoundingClientRect = () => ({ top: tops[id] ?? 0 }) as DOMRect;
      document.body.append(section);
    }
  }

  const current = () =>
    screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("aria-current") === "location")
      .map((link) => link.getAttribute("href"));

  afterEach(() => {
    document.querySelectorAll("body > section").forEach((s) => s.remove());
    vi.restoreAllMocks();
  });

  it("marks no section in the server render", () => {
    navigation.pathname = "/en";
    const html = renderToString(
      <LocaleProvider initialLocale="en">
        <ConsultingHeader />
      </LocaleProvider>,
    );
    expect(html).toContain('href="#practices"');
    expect(html).not.toContain('aria-current="location"');
  });

  it("follows the scroll, and picks the last section at the bottom", () => {
    vi.spyOn(root, "scrollHeight", "get").mockReturnValue(10_000);
    sections({ practices: 400, services: 1200, process: 2000, contact: 3000 });
    inLocale("en", <ConsultingHeader />);
    // Above the first section: nothing is current.
    expect(current()).toEqual([]);

    Object.assign(tops, { practices: -300, services: 60, process: 900 });
    act(() => {
      fireEvent.scroll(window);
    });
    expect(current()).toEqual(["#services"]);
    expect(screen.getByRole("link", { name: "PRACTICES" })).not.toHaveAttribute(
      "aria-current",
    );

    // At the very bottom the short last section wins.
    vi.spyOn(root, "scrollHeight", "get").mockReturnValue(0);
    act(() => {
      fireEvent(window, new Event("resize"));
    });
    expect(current()).toEqual(["#contact"]);
  });
});

describe("ConsultingFooter", () => {
  it.each(["en", "es"] as const)(
    "links to opa.so's policy pages in %s",
    (locale) => {
      const t = uiStrings(locale);
      inLocale(locale, <ConsultingFooter />);

      expect(
        screen.getByText(/© \d{4} VICENTE OPASO · BENALMÁDENA, MÁLAGA/),
      ).toBeInTheDocument();
      expect(
        screen.getByText(t.copyrightTagline, { exact: false }),
      ).toBeInTheDocument();
      expect(screen.getByRole("img", { name: t.heartLabel })).toHaveTextContent(
        "❤︎",
      );
      for (const [label, slug] of [
        [t.privacyPolicy, "privacy-policy"],
        [t.cookiePolicy, "cookie-policy"],
        [t.accessibility, "accessibility"],
        [t.technicalGovernance, "technical-governance"],
      ]) {
        expect(screen.getByRole("link", { name: label })).toHaveAttribute(
          "href",
          `/${locale}/${slug}`,
        );
      }
    },
  );
});

describe("localeFromParam", () => {
  it("keeps a supported locale and falls back to English otherwise", () => {
    expect(localeFromParam("es")).toBe("es");
    expect(localeFromParam("fr")).toBe("en");
  });
});
