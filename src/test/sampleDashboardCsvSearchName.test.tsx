import { describe, it, expect, afterEach, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import HeroSection from "@/components/landing/HeroSection";
import { filingsCsvFileName } from "@/lib/sampleDashboard";

describe("filings CSV file name with a search", () => {
  it("names the search in the file so a searched export is not mistaken for the full list", () => {
    expect(filingsCsvFileName("Sharma Enterprises", "FY 2026-27", "all", "rahul")).toBe(
      "sharma-enterprises-fy-2026-27-matching-rahul-filings.csv",
    );
    expect(filingsCsvFileName("Sharma Enterprises", "FY 2026-27", "overdue", "Rahul M.")).toBe(
      "sharma-enterprises-fy-2026-27-overdue-matching-rahul-m-filings.csv",
    );
  });

  it("ignores a blank search and punctuation that would not survive in a file name", () => {
    expect(filingsCsvFileName("Sharma Enterprises", "FY 2026-27", "all", "   ")).toBe(
      "sharma-enterprises-fy-2026-27-filings.csv",
    );
    expect(filingsCsvFileName("Sharma Enterprises", "FY 2026-27", "open", "!!!")).toBe(
      "sharma-enterprises-fy-2026-27-open-filings.csv",
    );
  });

  it("caps a very long search and does not leave a trailing dash", () => {
    const name = filingsCsvFileName("Sharma Enterprises", "FY 2026-27", "all", `${"gst ".repeat(30)}`);
    expect(name.length).toBeLessThan("sharma-enterprises-fy-2026-27-matching-".length + 40 + "-filings.csv".length + 1);
    expect(name).toMatch(/-matching-(gst-)*gst-filings\.csv$/);
  });
});

describe("sample dashboard CSV export name", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("downloads a searched view under a file name that includes the search", () => {
    const names: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      names.push(this.download);
    });
    Object.assign(URL, { createObjectURL: vi.fn(() => "blob:csv"), revokeObjectURL: vi.fn() });

    render(<HeroSection />);
    fireEvent.change(screen.getByRole("searchbox", { name: "Search filings by task or assignee" }), {
      target: { value: "rahul" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Export CSV" }));

    expect(names).toHaveLength(1);
    expect(names[0]).toMatch(/-matching-rahul-filings\.csv$/);
  });
});
