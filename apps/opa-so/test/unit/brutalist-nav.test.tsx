import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const navigation = { pathname: "/en" };

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useParams: () => ({ lang: "en" }),
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: "dark",
    systemTheme: "dark",
    setTheme: vi.fn(),
  }),
}));

vi.mock("../../app/components/LocaleProvider", () => ({
  useLocale: () => ({ locale: "en" }),
}));

import { BrutalistNav } from "../../app/components/BrutalistNav";

describe("BrutalistNav logo images", () => {
  it("loads both theme logos eagerly without claiming high fetch priority", () => {
    const { container } = render(<BrutalistNav />);
    const logos = container.querySelectorAll("img.v3-nav-logo-img");

    expect(logos).toHaveLength(2);
    for (const logo of logos) {
      // One variant is always hidden by CSS and neither is the LCP element,
      // so neither may compete with the page's real LCP image.
      expect(logo).toHaveAttribute("loading", "eager");
      expect(logo).not.toHaveAttribute("fetchpriority", "high");
    }
  });
});

describe("BrutalistNav marks where the reader is", () => {
  let contactTop = 2000;
  const root = document.documentElement;

  function contactSection() {
    const section = document.createElement("section");
    section.id = "contact";
    section.getBoundingClientRect = () => ({ top: contactTop }) as DOMRect;
    document.body.append(section);
  }

  const link = (name: string) => screen.getByRole("link", { name });

  afterEach(() => {
    document.querySelectorAll("body > section").forEach((s) => s.remove());
    navigation.pathname = "/en";
    contactTop = 2000;
    vi.restoreAllMocks();
  });

  it("marks CONTACT, and not ABOUT, once the contact section is being read", () => {
    vi.spyOn(root, "scrollHeight", "get").mockReturnValue(10_000);
    contactSection();
    render(<BrutalistNav />);
    expect(link("ABOUT")).toHaveAttribute("aria-current", "page");
    expect(link("CONTACT")).not.toHaveAttribute("aria-current");

    contactTop = 40;
    act(() => {
      fireEvent.scroll(window);
    });
    expect(link("CONTACT")).toHaveAttribute("aria-current", "location");
    expect(link("ABOUT")).not.toHaveAttribute("aria-current");
  });

  it("leaves CONTACT unmarked on other pages, whose #contact is not the home page's", () => {
    vi.spyOn(root, "scrollHeight", "get").mockReturnValue(10_000);
    navigation.pathname = "/en/cv";
    contactTop = 0;
    contactSection();
    render(<BrutalistNav />);
    expect(link("CV")).toHaveAttribute("aria-current", "page");
    expect(link("CONTACT")).not.toHaveAttribute("aria-current");
    expect(link("ABOUT")).not.toHaveAttribute("aria-current");
  });
});
