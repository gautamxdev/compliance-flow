import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import AccountabilitySection, {
  ACTIVITY_STATUS,
  getAccountabilityActivities,
} from "@/components/landing/AccountabilitySection";

describe("Accountability activity status", () => {
  it("only marks a filing as filed", () => {
    expect(ACTIVITY_STATUS["marked as filed"]).toBe("filed");
    expect(ACTIVITY_STATUS.uploaded).not.toBe("filed");
    expect(ACTIVITY_STATUS["created task"]).toBe("pending");
  });

  it("accents each sample row by its action", () => {
    render(<AccountabilitySection />);
    const list = screen.getByRole("list", { name: "Recent Activity" });
    const rows = within(list).getAllByRole("listitem");
    const activities = getAccountabilityActivities();
    expect(rows).toHaveLength(activities.length);
    rows.forEach((row, i) => {
      expect(row.getAttribute("data-status")).toBe(ACTIVITY_STATUS[activities[i].action]);
    });
    const filedRow = rows[activities.findIndex((a) => a.action === "marked as filed")];
    expect(filedRow.getAttribute("data-status")).toBe("filed");
  });
});
