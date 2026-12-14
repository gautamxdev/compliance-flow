import { describe, it, expect, afterEach } from "vitest";
import { act, render } from "@testing-library/react";
import AccountabilitySection from "@/components/landing/AccountabilitySection";
import ProblemSection from "@/components/landing/ProblemSection";

const original = window.matchMedia;

/** matchMedia stub whose reduced-motion answer can be flipped while mounted. */
function installMatchMedia(initial: boolean) {
  let matches = initial;
  const listeners = new Set<() => void>();
  window.matchMedia = ((query: string) => ({
    get matches() {
      return matches;
    },
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: (_: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
    dispatchEvent: () => true,
  })) as unknown as typeof window.matchMedia;
  return {
    set(next: boolean) {
      matches = next;
      listeners.forEach((cb) => cb());
    },
  };
}

describe("reduced motion switched on while the page is open", () => {
  afterEach(() => {
    window.matchMedia = original;
  });

  it("stops the accountability ping dots and activity hover motion", () => {
    const media = installMatchMedia(false);
    const { container } = render(<AccountabilitySection />);
    expect(container.querySelectorAll(".animate-ping")).toHaveLength(3);
    expect(container.innerHTML).toContain("hover:-translate-y-[2px]");

    act(() => media.set(true));
    expect(container.querySelectorAll(".animate-ping")).toHaveLength(0);
    expect(container.innerHTML).not.toContain("hover:-translate-y-[2px]");

    act(() => media.set(false));
    expect(container.querySelectorAll(".animate-ping")).toHaveLength(3);
  });

  it("drops the problem card hover lift", () => {
    const media = installMatchMedia(false);
    const { container } = render(<ProblemSection />);
    expect(container.innerHTML).toContain("hover:-translate-y-2");

    act(() => media.set(true));
    expect(container.innerHTML).not.toContain("hover:-translate-y-2");
  });
});
