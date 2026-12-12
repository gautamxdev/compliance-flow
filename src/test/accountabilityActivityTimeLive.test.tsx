import { describe, it, expect, afterEach, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import AccountabilitySection from "@/components/landing/AccountabilitySection";

const labels = () =>
  Array.from(within(screen.getByRole("list", { name: "Recent Activity" })).getAllByRole("listitem")).map(
    (item) => item.querySelector("time")?.textContent,
  );

describe("Recent Activity times on a page left open", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("ages the relative labels as time passes", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 12, 15, 0));

    render(<AccountabilitySection />);
    expect(labels()).toEqual(["2 hours ago", "Yesterday", "2 days ago", "3 days ago"]);

    act(() => {
      vi.advanceTimersByTime(3 * 60 * 60_000);
    });
    expect(labels()).toEqual(["5 hours ago", "Yesterday", "2 days ago", "3 days ago"]);
  });

  it("moves the labels on to the next day after midnight", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 12, 23, 30));

    render(<AccountabilitySection />);
    expect(labels()[1]).toBe("Yesterday");

    act(() => {
      vi.advanceTimersByTime(60 * 60_000);
    });
    // The 21:30 upload is only 3 hours old; yesterday's filing is now two days back.
    expect(labels()).toEqual(["3 hours ago", "2 days ago", "3 days ago", "4 days ago"]);
  });

  it("catches up when the tab becomes visible again", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 12, 15, 0));

    render(<AccountabilitySection />);
    // Jump the clock without running the refresh timer, as a throttled background tab would.
    vi.setSystemTime(new Date(2026, 11, 12, 19, 0));
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(labels()[0]).toBe("6 hours ago");
  });

  it("stops refreshing after the section unmounts", () => {
    vi.useFakeTimers();
    const { unmount } = render(<AccountabilitySection />);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
