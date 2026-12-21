import { describe, it, expect, afterEach, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import HeroSection from "@/components/landing/HeroSection";

const taskNames = () =>
  screen
    .getAllByTestId("task-name")
    .map((el) => el.textContent);

describe("sample dashboard compact due-date sort", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("lets screens below lg cycle the due sort, since the Due column is hidden there", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 9, 9));

    render(<HeroSection />);

    const compact = screen.getByTestId("compact-due-sort");
    expect(compact).toHaveClass("lg:hidden");
    expect(compact).toHaveTextContent("Sort by due");
    expect(compact).toHaveAccessibleName(
      "Sort by due. Click to sort by due date, earliest first.",
    );
    expect(taskNames()).toEqual([
      "GST R1 - October",
      "GST R1 - November",
      "ITR Filing",
      "Tax Audit",
    ]);

    fireEvent.click(compact);
    expect(compact).toHaveTextContent("Due: earliest first");
    expect(taskNames()).toEqual([
      "ITR Filing",
      "Tax Audit",
      "GST R1 - October",
      "GST R1 - November",
    ]);
    expect(screen.getByRole("columnheader", { name: /Due/ })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );

    fireEvent.click(compact);
    expect(compact).toHaveTextContent("Due: latest first");
    expect(taskNames()).toEqual([
      "GST R1 - November",
      "GST R1 - October",
      "Tax Audit",
      "ITR Filing",
    ]);

    fireEvent.click(compact);
    expect(compact).toHaveTextContent("Sort by due");
    expect(taskNames()[0]).toBe("GST R1 - October");
  });

  it("stays in step with the Due header sort", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 9, 9));

    render(<HeroSection />);

    fireEvent.click(screen.getByRole("button", { name: "Due" }));
    expect(screen.getByTestId("compact-due-sort")).toHaveTextContent("Due: earliest first");
  });
});
