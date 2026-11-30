import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import NotFound from "@/pages/NotFound";
import { suggestPage } from "@/lib/suggestRoute";

describe("404 suggests the home page for home and index links", () => {
  it("maps /home and /index.* links to the landing page", () => {
    expect(suggestPage("/home")?.path).toBe("/");
    expect(suggestPage("/Home/")?.path).toBe("/");
    expect(suggestPage("/index.html")?.path).toBe("/");
    expect(suggestPage("/index.php")?.path).toBe("/");
    expect(suggestPage("/homepage")).toBeNull();
    expect(suggestPage("/some")).toBeNull();
    expect(suggestPage("/indx")).toBeNull();
  });

  it("prefers a specific page named in the same link", () => {
    expect(suggestPage("/home/privacy")?.path).toBe("/privacy");
    expect(suggestPage("/terms/index.html")?.path).toBe("/terms");
  });

  it("shows the home page suggestion on the 404 screen", () => {
    render(
      <MemoryRouter initialEntries={["/index.html"]}>
        <NotFound />
      </MemoryRouter>,
    );
    expect(screen.getByTestId("route-suggestion")).toHaveTextContent("Did you mean the home page?");
    const links = screen.getAllByRole("link", { name: "the home page" });
    expect(links[0]).toHaveAttribute("href", "/");
  });
});
