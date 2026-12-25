import { describe, it, expect, afterEach } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import HeroSection from "@/components/landing/HeroSection";

// The Assigned column (md and up) should show which person is filtering the
// table, the same way the compact name beside each task already does.
const desktopAssignee = (task: string) => {
  const name = within(screen.getByRole("table"))
    .getAllByTestId("task-name")
    .find((el) => el.textContent === task);
  if (!name) throw new Error(`row ${task} not found`);
  const row = name.closest("tr") as HTMLTableRowElement;
  const button = within(row)
    .getAllByRole("button", { name: /^Show filings assigned to / })
    .find((el) => !el.closest('[data-testid="task-assignee-compact"]'));
  if (!button) throw new Error(`desktop assignee for ${task} not found`);
  return button;
};

describe("sample dashboard desktop assignee active state", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("marks the active person in the Assigned column and unmarks them on a second click", () => {
    render(<HeroSection />);
    const rahul = desktopAssignee("Tax Audit");
    expect(rahul.className).not.toMatch(/(^|\s)underline(\s|$)/);

    fireEvent.click(rahul);

    const active = desktopAssignee("Tax Audit");
    expect(active).toHaveAttribute("aria-pressed", "true");
    expect(active.className).toMatch(/(^|\s)underline(\s|$)/);
    expect(active.className).toMatch(/(^|\s)font-medium(\s|$)/);

    fireEvent.click(active);
    expect(desktopAssignee("Tax Audit").className).not.toMatch(/(^|\s)underline(\s|$)/);
  });
});
