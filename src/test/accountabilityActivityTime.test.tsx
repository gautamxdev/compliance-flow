import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import AccountabilitySection, { getAccountabilityActivities } from "@/components/landing/AccountabilitySection";
import { formatActivityTime } from "@/lib/activityTime";

describe("Accountability activity times", () => {
  const now = new Date(2026, 11, 10, 15, 0);

  it("formats minutes, hours, yesterday and days relative to now", () => {
    expect(formatActivityTime(new Date(now.getTime() - 5 * 60000), now)).toBe("5 minutes ago");
    expect(formatActivityTime(new Date(now.getTime() - 2 * 3600000), now)).toBe("2 hours ago");
    expect(formatActivityTime(new Date(2026, 11, 9, 9, 0), now)).toBe("Yesterday");
    expect(formatActivityTime(new Date(2026, 11, 9, 18, 0), now)).toBe("21 hours ago");
    expect(formatActivityTime(new Date(2026, 11, 7, 9, 0), now)).toBe("3 days ago");
    expect(formatActivityTime(new Date(now.getTime() + 60000), now)).toBe("1 minute ago");
  });

  it("keeps the sample feed's labels and orders it newest first", () => {
    const labels = getAccountabilityActivities(now).map((a) => formatActivityTime(a.at, now));
    expect(labels).toEqual(["2 hours ago", "Yesterday", "2 days ago", "3 days ago"]);
  });

  it("renders each time as a machine-readable <time> element", () => {
    render(<AccountabilitySection />);
    const list = screen.getByRole("list", { name: "Recent Activity" });
    const times = list.querySelectorAll("time");
    expect(times).toHaveLength(getAccountabilityActivities().length);
    times.forEach((t) => {
      expect(Number.isNaN(Date.parse(t.getAttribute("dateTime") ?? ""))).toBe(false);
      expect(t.getAttribute("title")).toBeTruthy();
    });
    expect(within(list).getByText("2 hours ago").tagName).toBe("TIME");
  });
});
