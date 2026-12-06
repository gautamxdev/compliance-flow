import { describe, it, expect, afterEach, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import HeroSection from "@/components/landing/HeroSection";
import { filterTasksByQuery, getSampleDashboardTasks, splitByQuery } from "@/lib/sampleDashboard";

describe("sample dashboard multi-word search", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("matches every word on its own, across task name and assignee", () => {
    const tasks = getSampleDashboardTasks(new Date(2026, 9, 9));

    expect(filterTasksByQuery(tasks, "gst november").map((t) => t.task)).toEqual(["GST R1 - November"]);
    expect(filterTasksByQuery(tasks, "  Rahul   AUDIT ").map((t) => t.task)).toEqual(["Tax Audit"]);
    expect(filterTasksByQuery(tasks, "rahul october").map((t) => t.task)).toEqual(["GST R1 - October"]);
    expect(filterTasksByQuery(tasks, "priya audit")).toEqual([]);
  });

  it("marks each matched word and merges touching matches", () => {
    expect(splitByQuery("GST R1 - November", "gst november")).toEqual([
      { text: "GST", match: true },
      { text: " R1 - ", match: false },
      { text: "November", match: true },
    ]);
    expect(splitByQuery("Tax Audit", "audit tax")).toEqual([
      { text: "Tax", match: true },
      { text: " ", match: false },
      { text: "Audit", match: true },
    ]);
    expect(splitByQuery("Tax Audit", "tax audit")).toEqual([{ text: "Tax Audit", match: true }]);
    expect(splitByQuery("GST R1", "gs st")).toEqual([
      { text: "GST", match: true },
      { text: " R1", match: false },
    ]);
  });

  it("narrows the table and highlights each word", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 9, 9));

    render(<HeroSection />);
    fireEvent.change(screen.getByRole("searchbox", { name: "Search filings by task or assignee" }), {
      target: { value: "gst november" },
    });
    const names = within(screen.getByRole("table")).getAllByTestId("task-name");
    expect(names.map((el) => el.textContent)).toEqual(["GST R1 - November"]);
    expect(Array.from(names[0].querySelectorAll("mark")).map((m) => m.textContent)).toEqual(["GST", "November"]);
  });
});
