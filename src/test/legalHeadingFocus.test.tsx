import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";

describe("legal page heading focus", () => {
  it.each([
    ["Privacy Policy", "/privacy", Privacy],
    ["Terms of Use", "/terms", Terms],
  ] as const)("focuses the %s heading on arrival", (name, path, Page) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <Page />
      </MemoryRouter>,
    );

    const heading = screen.getByRole("heading", { level: 1, name });
    expect(heading).toHaveAttribute("tabindex", "-1");
    expect(document.activeElement).toBe(heading);
  });
});
