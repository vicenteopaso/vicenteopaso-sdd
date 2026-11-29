import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/en",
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
