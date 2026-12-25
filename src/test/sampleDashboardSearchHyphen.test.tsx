import { describe, it, expect, afterEach } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import HeroSection from "@/components/landing/HeroSection";
import { filterTasksByQuery, getSampleDashboardTasks, splitByQuery } from "@/lib/sampleDashboard";

const tasks = getSampleDashboardTasks(new Date(2026, 11, 25));
const names = (query: string) => filterTasksByQuery(tasks, query).map((task) => task.task);

describe("dashboard search treats hyphens as spaces", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("finds the same filings for a hyphenated query as for the spaced one", () => {
    expect(names("gst-r1")).toEqual(["GST R1 - October", "GST R1 - November"]);
    expect(names("gst-r1")).toEqual(names("gst r1"));
    expect(names("tax-audit")).toEqual(["Tax Audit"]);
    expect(names("rahul_audit")).toEqual(["Tax Audit"]);
  });

  it("keeps every filing when the query is only hyphens", () => {
    expect(names("-")).toHaveLength(tasks.length);
    expect(names(" - ")).toHaveLength(tasks.length);
  });

  it("highlights the words of a hyphenated query in the table", () => {
    expect(splitByQuery("GST R1 - October", "gst-r1")).toEqual([
      { text: "GST R1", match: true },
      { text: " - October", match: false },
    ]);

    render(<HeroSection />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "tax-audit" } });
    const table = screen.getByRole("table");
    expect(within(table).getAllByTestId("task-name").map((el) => el.textContent)).toEqual(["Tax Audit"]);
    expect(table.querySelector("mark")?.textContent).toBe("Tax Audit");
  });
});
