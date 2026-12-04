import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import AccountabilitySection from "@/components/landing/AccountabilitySection";

describe("accountability activity log", () => {
  it("is a list named by its Recent Activity heading", () => {
    render(<AccountabilitySection />);
    const list = screen.getByRole("list", { name: "Recent Activity" });
    const items = within(list).getAllByRole("listitem");
    expect(items.length).toBeGreaterThan(1);
    expect(items[0]).toHaveTextContent(/Rahul M\. uploaded Balance Sheet - FY/);
  });

  it("hides the action icons and hover accent bar from screen readers", () => {
    render(<AccountabilitySection />);
    const list = screen.getByRole("list", { name: "Recent Activity" });
    for (const item of within(list).getAllByRole("listitem")) {
      const svg = item.querySelector("svg");
      expect(svg?.closest("[aria-hidden='true']")).not.toBeNull();
      expect(item.firstElementChild).toHaveAttribute("aria-hidden", "true");
    }
  });
});
