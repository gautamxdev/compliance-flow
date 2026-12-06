import { describe, it, expect, afterEach, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import HeroSection from "@/components/landing/HeroSection";
import { msUntilNextMidnight } from "@/hooks/useToday";

const heading = () => screen.getByRole("heading", { level: 3, name: /Sharma Enterprises/ });

describe("sample dashboard day rollover", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("measures the time left until local midnight", () => {
    expect(msUntilNextMidnight(new Date(2026, 11, 10, 23, 59, 0))).toBe(60_000);
    expect(msUntilNextMidnight(new Date(2026, 11, 10, 0, 0, 0))).toBe(86_400_000);
  });

  it("moves late/left hints to the new day at midnight", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 10, 23, 59, 0));

    render(<HeroSection />);
    expect(screen.getAllByText(/due tomorrow/).length).toBeGreaterThan(0);
    expect(screen.queryAllByText(/due today/)).toHaveLength(0);

    act(() => {
      vi.advanceTimersByTime(2 * 60_000);
    });
    expect(screen.getAllByText(/due today/).length).toBeGreaterThan(0);
    expect(screen.queryAllByText(/due tomorrow/)).toHaveLength(0);
  });

  it("switches the financial year label when 31 March rolls into 1 April", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 2, 31, 23, 59, 30));

    render(<HeroSection />);
    expect(heading()).toHaveTextContent("FY 2026-27");

    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(heading()).toHaveTextContent("FY 2027-28");
  });

  it("rechecks the day when a background tab becomes visible", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 10, 9, 0, 0));

    render(<HeroSection />);
    expect(screen.getAllByText(/due tomorrow/).length).toBeGreaterThan(0);

    vi.setSystemTime(new Date(2026, 11, 11, 9, 0, 0));
    act(() => {
      fireEvent(document, new Event("visibilitychange"));
    });
    expect(screen.getAllByText(/due today/).length).toBeGreaterThan(0);
  });
});
