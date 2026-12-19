import { describe, it, expect, afterEach, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import HeroSection from "@/components/landing/HeroSection";

// Reset view, the empty-result Clear search and Show all filings all disappear
// once used. A keyboard or screen reader user who activated one would otherwise
// be dropped back to <body> and have to Tab from the top of the page again.
describe("sample dashboard focus after a control removes itself", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("moves focus to the search box after Reset view", () => {
    render(<HeroSection />);
    fireEvent.click(screen.getByRole("button", { name: "Open only" }));

    const reset = screen.getByRole("button", { name: "Reset view" });
    reset.focus();
    fireEvent.click(reset);

    expect(screen.queryByRole("button", { name: "Reset view" })).toBeNull();
    expect(screen.getByRole("searchbox")).toHaveFocus();
  });

  it("moves focus to the search box after clearing a search with no matches", () => {
    render(<HeroSection />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzzz" } });

    const clear = screen.getByRole("button", { name: "Clear search" });
    clear.focus();
    fireEvent.click(clear);

    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(screen.getByRole("searchbox")).toHaveFocus();
  });

  it("moves focus to the All chip after Show all filings", () => {
    // Early in the FY nothing open is past due yet, so Overdue is empty.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 3, 5));

    render(<HeroSection />);
    fireEvent.click(screen.getByRole("button", { name: "Overdue" }));

    const showAll = screen.getByRole("button", { name: "Show all filings" });
    showAll.focus();
    fireEvent.click(showAll);

    expect(screen.getByRole("button", { name: "All" })).toHaveFocus();
  });
});
