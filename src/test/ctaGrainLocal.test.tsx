import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import CTASection, { GRAIN_TEXTURE_URL } from "@/components/landing/CTASection";

describe("CTA grain texture", () => {
  it("is an inline SVG data URI rather than a third-party image", () => {
    expect(GRAIN_TEXTURE_URL.startsWith("data:image/svg+xml,")).toBe(true);
    expect(decodeURIComponent(GRAIN_TEXTURE_URL)).toContain("feTurbulence");
  });

  it("does not reference any remote URL in the CTA markup", () => {
    const { container } = render(<CTASection />);
    expect(screen.getByTestId("cta-grain").style.backgroundImage).toContain("data:image/svg+xml");
    expect(container.innerHTML).not.toContain("grainy-gradients");
    expect(container.innerHTML).not.toMatch(/https?:\/\/(?!www\.w3\.org)/);
  });
});
