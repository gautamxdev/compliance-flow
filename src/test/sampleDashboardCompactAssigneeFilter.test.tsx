import { describe, it, expect, afterEach } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import HeroSection from "@/components/landing/HeroSection";

// Below md the Assigned column is hidden, so the name shown beside each task
// is the only place a phone user sees who owns a filing. It should offer the
// same "show this person's filings" shortcut as the desktop Assigned column.
const compactAssignee = (task: string) => {
  const name = within(screen.getByRole("table"))
    .getAllByTestId("task-name")
    .find((el) => el.textContent === task);
  if (!name) throw new Error(`row ${task} not found`);
  const row = name.closest("tr") as HTMLTableRowElement;
  return within(within(row).getByTestId("task-assignee-compact")).getByRole("button");
};

const shownTasks = () =>
  within(screen.getByRole("table"))
    .getAllByTestId("task-name")
    .map((el) => el.textContent);

describe("sample dashboard compact assignee shortcut", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("narrows the table to one person's filings from the name beside the task", () => {
    render(<HeroSection />);
    const rahul = compactAssignee("Tax Audit");
    expect(rahul).toHaveAccessibleName("Show filings assigned to Rahul M.");
    expect(rahul).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(rahul);

    expect(screen.getByRole("searchbox")).toHaveValue("Rahul M.");
    expect(shownTasks()).toEqual(["GST R1 - October", "Tax Audit"]);
    expect(window.location.search).toContain("q=Rahul+M.");
    expect(compactAssignee("Tax Audit")).toHaveAttribute("aria-pressed", "true");
  });

  it("goes back to everyone on a second tap of the active person", () => {
    render(<HeroSection />);
    fireEvent.click(compactAssignee("GST R1 - November"));
    expect(shownTasks()).toEqual(["GST R1 - November"]);

    fireEvent.click(compactAssignee("GST R1 - November"));

    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(shownTasks()).toHaveLength(4);
  });
});
