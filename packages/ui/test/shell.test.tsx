import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({
  pathname: "/en/cv" as string | null,
  push: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ push: nav.push }),
}));

import {
  ContentsIndex,
  ContrastIcon,
  LanguageSwitch,
  SecHead,
  SiteFooter,
  SiteHeader,
  StatStrip,
} from "../src";

afterEach(() => {
  nav.pathname = "/en/cv";
  nav.push.mockReset();
});

const names = { en: "EN", es: "ES" };

describe("LanguageSwitch", () => {
  it("names the other language and switches the current page to it", () => {
    render(
      <LanguageSwitch locale="en" names={names} label="Switch language" />,
    );
    const button = screen.getByRole("button", { name: "Switch language: ES" });
    expect(button).toHaveTextContent("ES");
    fireEvent.click(button);
    expect(nav.push).toHaveBeenCalledWith("/es/cv");
  });

  it("switches from Spanish to English", () => {
    nav.pathname = "/es";
    render(<LanguageSwitch locale="es" names={names} label="Cambiar idioma" />);
    fireEvent.click(screen.getByRole("button", { name: "Cambiar idioma: EN" }));
    expect(nav.push).toHaveBeenCalledWith("/en");
  });

  it("falls back to the locale root without a pathname", () => {
    nav.pathname = null;
    render(
      <LanguageSwitch locale="en" names={names} label="Switch language" />,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(nav.push).toHaveBeenCalledWith("/es");
  });
});

describe("SiteHeader", () => {
  it("renders the brand, labelled navigation and controls slots", () => {
    render(
      <SiteHeader
        brand={<span>brand</span>}
        navLabel="Main"
        links={[
          { label: "About", href: "/en" },
          { label: "CV", href: "/en/cv", current: true },
          { label: "Practices", href: "#practices", current: "location" },
        ]}
        controls={<button type="button">control</button>}
      />,
    );
    expect(screen.getByRole("banner")).toHaveClass("v3-nav");
    expect(screen.getByText("brand").parentElement).toHaveClass("v3-nav-brand");
    const navigation = screen.getByRole("navigation", { name: "Main" });
    expect(navigation).toHaveClass("v3-nav-links");
    expect(screen.getByRole("link", { name: "CV" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "About" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(screen.getByRole("link", { name: "Practices" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    expect(
      screen.getByRole("button", { name: "control" }).parentElement,
    ).toHaveClass("v3-nav-controls");
  });

  it("adds a link's own class, e.g. for a wide-screens-only link", () => {
    render(
      <SiteHeader
        brand={null}
        navLabel="Main"
        links={[
          { label: "About", href: "/en" },
          {
            label: "Consulting",
            href: "https://consulting.opa.so/en",
            className: "v3-nav-link--wide",
          },
        ]}
        controls={null}
      />,
    );
    expect(screen.getByRole("link", { name: "Consulting" })).toHaveClass(
      "v3-nav-link",
      "v3-nav-link--wide",
    );
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "class",
      "v3-nav-link",
    );
  });
});

describe("SiteFooter", () => {
  it("renders the copyright in capitals and the links with separators between them", () => {
    const { container } = render(
      <SiteFooter
        owner="Vicente Opaso"
        location="Benalmádena, Málaga"
        tagline="MADE WITH"
        heartLabel="love"
        links={[
          { label: "Privacy", href: "/en/privacy-policy" },
          { label: "Cookies", href: "/en/cookie-policy" },
        ]}
      />,
    );
    expect(screen.getByRole("contentinfo")).toHaveClass("v3-footer");
    const year = new Date().getFullYear();
    const line = screen.getByText(
      `© ${year} VICENTE OPASO · BENALMÁDENA, MÁLAGA`,
    );
    expect(line.parentElement).toHaveClass("v3-footer-copyright");
    const heart = screen.getByRole("img", { name: "love" });
    expect(heart).toHaveClass("v3-footer-heart");
    // A no-break space keeps the heart on the tagline's last line.
    expect(heart.parentElement?.textContent).toBe("MADE WITH\u00A0❤︎");
    expect(screen.getByRole("link", { name: "Cookies" })).toHaveAttribute(
      "href",
      "/en/cookie-policy",
    );
    expect(container.querySelectorAll(".v3-footer-sep")).toHaveLength(1);
  });
});

describe("SecHead", () => {
  it("renders §NN, the label and the rule", () => {
    const { container } = render(<SecHead n="02" label="Experience" />);
    expect(container.querySelector(".v3-sec-head-num")).toHaveTextContent(
      "§02",
    );
    expect(container.querySelector(".v3-sec-head-label")).toHaveTextContent(
      "Experience",
    );
    expect(container.querySelector(".v3-sec-head-rule")).toBeInTheDocument();
  });
});

describe("ContentsIndex", () => {
  const entries = [
    { n: "01", id: "summary", t: "Summary", s: "who" },
    { n: "02", id: "work", t: "Work", s: "where" },
  ];

  it("links each numbered entry to its section", () => {
    render(<ContentsIndex title="Contents" entries={entries} />);
    expect(screen.getByText("Contents")).toHaveClass("v3-toc-title");
    const link = screen.getByRole("link", { name: /Work/ });
    expect(link).toHaveAttribute("href", "#work");
    expect(link).toHaveTextContent("§02");
    expect(link.querySelector(".v3-cv-toc-sub")).not.toHaveClass(
      "v3-toc-sub-strong",
    );
  });

  it("can render full-strength subtitles", () => {
    render(
      <ContentsIndex title="Contents" entries={entries} strongSubtitles />,
    );
    expect(
      screen
        .getByRole("link", { name: /Work/ })
        .querySelector(".v3-cv-toc-sub"),
    ).toHaveClass("v3-toc-sub-strong");
  });
});

describe("StatStrip", () => {
  const items = [
    { k: "20+", v: "years" },
    { k: "8", v: "teams" },
  ];

  it("renders each figure with its caption", () => {
    const { container } = render(<StatStrip items={items} />);
    const section = container.querySelector("section");
    expect(section).toHaveAttribute("class", "v3-impact");
    expect(container.querySelectorAll(".v3-impact-cell")).toHaveLength(2);
    expect(screen.getByText("20+")).toHaveClass("v3-impact-stat");
    expect(screen.getByText("teams")).toHaveClass("v3-impact-caption");
  });

  it("adds extra classes to the section", () => {
    const { container } = render(
      <StatStrip items={items} className="v3-container" />,
    );
    expect(container.querySelector("section")).toHaveAttribute(
      "class",
      "v3-impact v3-container",
    );
  });
});

describe("ContrastIcon", () => {
  it("renders a decorative SVG that forwards props", () => {
    const { container } = render(
      <ContrastIcon className="icon" data-testid="contrast-icon" />,
    );
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveClass("icon");
    expect(svg).toHaveAttribute("data-testid", "contrast-icon");
  });
});
