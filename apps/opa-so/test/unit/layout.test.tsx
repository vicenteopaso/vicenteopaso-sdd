import type * as OpasoUi from "@opaso/ui";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/script", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
}));

vi.mock("next/font/google", () => ({
  Inter: () => ({ variable: "font-inter" }),
  Instrument_Serif: () => ({ variable: "font-instrument-serif" }),
  JetBrains_Mono: () => ({ variable: "font-jetbrains-mono" }),
}));

vi.mock("next/font/local", () => ({
  default: () => ({ variable: "font-dm-sans" }),
}));

vi.mock("../../app/components/AnalyticsWrapper", () => ({
  AnalyticsWrapper: () => <div data-testid="analytics" />,
}));

vi.mock("../../app/components/BrutalistNav", () => ({
  BrutalistNav: () => <header data-testid="header" />,
}));

vi.mock("../../app/components/BrutalistFooter", () => ({
  BrutalistFooter: () => <footer data-testid="footer" />,
}));

// The real ThemeProvider renders next-themes' inline script, which the
// bridge-order test needs.
vi.mock("@opaso/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof OpasoUi>()),
  LocaleProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="locale-provider">{children}</div>
  ),
}));

vi.mock("../../app/components/GlobalErrorHandler", () => ({
  GlobalErrorHandler: () => <div data-testid="global-error-handler" />,
}));

vi.mock("../../app/components/ErrorBoundary", () => ({
  ErrorBoundary: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="error-boundary">{children}</div>
  ),
}));

vi.mock("../../app/components/WebMcpInit", () => ({
  WebMcpInit: () => <div data-testid="webmcp-init" />,
}));

import { preferencesInitScript } from "@opaso/preferences";
import { renderToStaticMarkup } from "react-dom/server";

import RootLayout, {
  generateMetadata,
  generateStaticParams,
} from "../../app/[lang]/layout";

// next-themes reads the OS theme on mount; jsdom has no matchMedia.
beforeAll(() => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: false,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
});

afterAll(() => {
  vi.unstubAllGlobals();
});

async function renderLayout(lang: string, children: React.ReactNode = <div />) {
  return RootLayout({ children, params: Promise.resolve({ lang }) });
}

describe("RootLayout ([lang])", () => {
  it("prerenders one root layout per supported locale", () => {
    expect(generateStaticParams()).toEqual([{ lang: "en" }, { lang: "es" }]);
  });

  it.each([
    ["en", "Skip to main content"],
    ["es", "Saltar al contenido principal"],
  ])(
    "serves <html lang=%s> and a localized skip link in the static HTML",
    async (lang, skipText) => {
      const html = renderToStaticMarkup(await renderLayout(lang));

      expect(html).toContain(`<html lang="${lang}"`);
      expect(html).toContain(`>${skipText}</a>`);
    },
  );

  it("server-renders WebSite JSON-LD for the active locale", async () => {
    const html = renderToStaticMarkup(await renderLayout("es"));
    const match = html.match(
      /<script type="application\/ld\+json">(.*?)<\/script>/,
    );

    const data = JSON.parse(match?.[1] ?? "null");
    expect(data["@type"]).toBe("WebSite");
    expect(data.inLanguage).toBe("es");
    expect(data.url).toBe("https://opa.so/es");
  });

  it("points the manifest at the locale-specific route", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ lang: "es" }),
    });

    expect(metadata.manifest).toBe("/es/manifest.webmanifest");
  });

  it("runs the preferences script first, before next-themes' script (D-03)", async () => {
    const html = renderToStaticMarkup(await renderLayout("en"));
    // Parse the markup rather than match it with a regex, so every <script>
    // the browser would see is found, whatever its case or attributes.
    const doc = new DOMParser().parseFromString(html, "text/html");
    const scripts = Array.from(
      doc.querySelectorAll("script"),
      (script) => script.textContent ?? "",
    );

    // First script in the document, inside <head>.
    expect(scripts[0]).toBe(preferencesInitScript);
    expect(html.indexOf(preferencesInitScript)).toBeLessThan(
      html.indexOf("</head>"),
    );
    // next-themes reads localStorage "theme" in a later inline script, after
    // the bridge has written the shared cookie's value there.
    const nextThemesScript = scripts.findIndex(
      (body, i) => i > 0 && body.includes("localStorage.getItem"),
    );
    expect(nextThemesScript).toBeGreaterThan(0);
  });

  it("takes the browser UI and tile colours from @opaso/tokens", async () => {
    const { viewport } = await import("../../app/[lang]/layout");
    const metadata = await generateMetadata({
      params: Promise.resolve({ lang: "en" }),
    });

    expect(viewport.themeColor).toEqual([
      { media: "(prefers-color-scheme: light)", color: "#f6f1e7" },
      { media: "(prefers-color-scheme: dark)", color: "#0d0c0a" },
    ]);
    expect(metadata.other?.["msapplication-TileColor"]).toBe("#0d0c0a");
  });

  it("wraps children in main content area and includes shell components", async () => {
    // Suppress hydration warning for <html> element in test environment
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      await renderLayout("en", <div data-testid="child">Hello world</div>),
    );
    consoleSpy.mockRestore();

    expect(screen.getByTestId("locale-provider")).toBeInTheDocument();
    expect(screen.getByTestId("global-error-handler")).toBeInTheDocument();
    expect(screen.getByTestId("header")).toBeInTheDocument();
    expect(screen.getByTestId("footer")).toBeInTheDocument();
    expect(screen.getByTestId("error-boundary")).toBeInTheDocument();
    expect(screen.getByTestId("webmcp-init")).toBeInTheDocument();
    expect(screen.getByTestId("analytics")).toBeInTheDocument();

    const main = document.querySelector("main");
    expect(main).not.toBeNull();
    expect(screen.getByTestId("child")).toBeInTheDocument();
  });
});
