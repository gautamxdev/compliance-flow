import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import NotFound from "@/pages/NotFound";
import { KNOWN_PAGES, suggestionHref } from "@/lib/suggestRoute";

const page = (path: string, key?: string) =>
  KNOWN_PAGES.find((p) => p.path === path && (key === undefined || p.key === key))!;

describe("404 suggestion keeps the link's section and dashboard view", () => {
  it("keeps the hash and query on a landing page suggestion", () => {
    expect(suggestionHref(page("/", "home"), "", "#faq")).toBe("/#faq");
    expect(suggestionHref(page("/", "index"), "?filter=overdue", "#sample-dashboard")).toBe(
      "/?filter=overdue#sample-dashboard",
    );
    expect(suggestionHref(page("/", "home"))).toBe("/");
  });

  it("keeps a hash inside the suggested section, but not one elsewhere", () => {
    expect(suggestionHref(page("/#faq"), "", "#faq-data")).toBe("/#faq-data");
    expect(suggestionHref(page("/#faq"), "", "#FAQ%2DData")).toBe("/#FAQ%2DData");
    expect(suggestionHref(page("/#faq"), "", "#pricing")).toBe("/#faq");
    expect(suggestionHref(page("/#faq"), "?q=gst", "")).toBe("/?q=gst#faq");
    expect(suggestionHref(page("/#cta", "demo"), "", "#faq-data")).toBe("/#cta");
  });

  it("links other pages by their bare path", () => {
    expect(suggestionHref(page("/privacy"), "?ref=mail", "#contact")).toBe("/privacy");
  });

  it("uses the kept hash on the 404 screen", () => {
    render(
      <MemoryRouter initialEntries={["/faq#faq-data"]}>
        <NotFound />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "FAQ" })).toHaveAttribute("href", "/#faq-data");
  });

  it("keeps a dashboard view on an old home link", () => {
    render(
      <MemoryRouter initialEntries={["/index.html?filter=overdue"]}>
        <NotFound />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole("link", { name: "the home page" })[0]).toHaveAttribute(
      "href",
      "/?filter=overdue",
    );
  });
});
