import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GitHubIcon } from "../../app/components/icons";

describe("Icon components", () => {
  it("renders GitHubIcon as a decorative SVG that forwards props", () => {
    const { container } = render(
      <GitHubIcon className="icon" data-testid="github-icon" />,
    );
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveClass("icon");
    expect(svg).toHaveAttribute("data-testid", "github-icon");
  });
});
