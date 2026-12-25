import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import HeroSection from "@/components/landing/HeroSection";

// The hero heading, intro and CTA buttons slide and fade in on load. Visitors
// who ask for reduced motion should see them straight away, without the motion.
describe("hero entrance animation and prefers-reduced-motion", () => {
  it("turns off the hero fade-in when reduced motion is preferred", () => {
    window.history.replaceState(null, "", "/");
    render(<HeroSection />);
    const heading = screen.getByRole("heading", { level: 1 });
    const intro = heading.nextElementSibling as HTMLElement;
    const buttons = intro.nextElementSibling as HTMLElement;

    for (const el of [heading, intro, buttons]) {
      expect(el.className).toContain("animate-fade-in");
      expect(el.className).toContain("motion-reduce:animate-none");
    }
    expect(buttons.querySelector("button")).not.toBeNull();
  });
});
