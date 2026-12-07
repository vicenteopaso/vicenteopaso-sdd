import { LocaleProvider } from "@opaso/ui";
import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { ConsultingFooter } from "@/app/components/ConsultingFooter";
import { ConsultingHeader } from "@/app/components/ConsultingHeader";
import { PlaceholderHeading } from "@/app/components/PlaceholderHeading";
import { localeFromParam, uiStrings } from "@/lib/i18n";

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
      expect(
        within(nav).getByRole("link", { name: "opa.so ↗" }),
      ).toHaveAttribute("href", `https://opa.so/${locale}`);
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

describe("ConsultingFooter", () => {
  it.each(["en", "es"] as const)(
    "links to opa.so's policy pages in %s",
    (locale) => {
      const t = uiStrings(locale);
      inLocale(locale, <ConsultingFooter />);

      expect(
        screen.getByText(/© \d{4} Vicente Opaso · Benalmádena, Málaga/),
      ).toBeInTheDocument();
      for (const [label, slug] of [
        [t.privacyPolicy, "privacy-policy"],
        [t.accessibility, "accessibility"],
        [t.technicalGovernance, "technical-governance"],
      ]) {
        expect(screen.getByRole("link", { name: label })).toHaveAttribute(
          "href",
          `https://opa.so/${locale}/${slug}`,
        );
      }
    },
  );
});

describe("PlaceholderHeading", () => {
  it("renders the English heading without a lang override on /en", () => {
    render(<PlaceholderHeading page="home" locale="en" />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toHaveTextContent("AI-native engineering, governed.");
    expect(h1).not.toHaveAttribute("lang");
  });

  it("marks the English heading lang=en on the Spanish page", () => {
    render(<PlaceholderHeading page="rates" locale="es" />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toHaveTextContent("Fixed scope. Fixed price.");
    expect(h1).toHaveAttribute("lang", "en");
  });
});

describe("localeFromParam", () => {
  it("keeps a supported locale and falls back to English otherwise", () => {
    expect(localeFromParam("es")).toBe("es");
    expect(localeFromParam("fr")).toBe("en");
  });
});
