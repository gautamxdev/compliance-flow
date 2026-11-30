import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Header from "@/components/landing/Header";

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

describe("header See how it works button", () => {
  let callback: Callback | null = null;
  let sections: HTMLElement | null = null;
  const original = window.matchMedia;

  beforeEach(() => {
    callback = null;
    sections = document.createElement("div");
    sections.innerHTML = '<section id="problem"></section><section id="core-idea"></section>';
    document.body.appendChild(sections);
    vi.stubGlobal(
      "IntersectionObserver",
      vi.fn().mockImplementation((cb: Callback) => {
        callback = cb;
        return { observe: vi.fn(), disconnect: vi.fn(), unobserve: vi.fn() };
      }),
    );
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    window.matchMedia = original;
    sections?.remove();
  });

  const entry = (id: string, isIntersecting: boolean) => ({
    target: document.getElementById(id)!,
    isIntersecting,
  });

  it("is marked as the current location only while the core idea section is in view", () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>,
    );
    const button = screen.getByRole("button", { name: "See how it works" });
    expect(button).not.toHaveAttribute("aria-current");

    act(() => callback?.([entry("core-idea", true)]));
    expect(button).toHaveAttribute("aria-current", "location");
    expect(button).toHaveClass("text-text-primary");

    act(() => callback?.([entry("core-idea", false), entry("problem", true)]));
    expect(button).not.toHaveAttribute("aria-current");
    expect(button).not.toHaveClass("text-text-primary");
    expect(button).toHaveClass("text-text-secondary");
  });
});
