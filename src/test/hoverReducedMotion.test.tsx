import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, within, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AccountabilitySection from "@/components/landing/AccountabilitySection";
import CTASection from "@/components/landing/CTASection";
import Header from "@/components/landing/Header";

const originalMatchMedia = window.matchMedia;

const mockReducedMotion = (reduce: boolean) => {
  window.matchMedia = ((query: string) =>
    ({
      matches: reduce && query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }) as unknown as MediaQueryList) as typeof window.matchMedia;
};

const iconWrappers = () =>
  within(screen.getByRole("list", { name: "Recent Activity" }))
    .getAllByRole("listitem")
    .map((item) => item.querySelector("svg")!.parentElement as HTMLElement);

describe("hover motion and prefers-reduced-motion", () => {
  afterEach(() => {
    cleanup();
    window.matchMedia = originalMatchMedia;
  });

  it("grows activity icons on hover only when motion is allowed", () => {
    mockReducedMotion(false);
    const { unmount } = render(<AccountabilitySection />);
    iconWrappers().forEach((el) => expect(el.className).toContain("group-hover:scale-110"));
    unmount();

    mockReducedMotion(true);
    render(<AccountabilitySection />);
    iconWrappers().forEach((el) => expect(el.className).not.toContain("scale-110"));
  });

  it("cancels the demo button scale and header arrow nudge under reduced motion", () => {
    mockReducedMotion(false);
    render(<CTASection />);
    const demo = screen.getByRole("link", { name: "Request a demo" });
    expect(demo.className).toContain("motion-reduce:hover:scale-100");
    expect(demo.className).toContain("motion-reduce:active:scale-100");

    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>,
    );
    const arrow = screen.getByRole("button", { name: "View sample dashboard" }).querySelector("svg")!;
    expect(arrow.getAttribute("class")).toContain("motion-reduce:group-hover:translate-x-0");
  });
});
