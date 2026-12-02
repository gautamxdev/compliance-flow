import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CANONICAL_ORIGIN, RouteEffects, canonicalForPath } from "@/components/RouteEffects";

const canonical = () =>
  document.head.querySelector('link[rel="canonical"]')?.getAttribute("href");

describe("route canonical link", () => {
  beforeEach(() => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    document.head.querySelectorAll('link[rel="canonical"]').forEach((l) => l.remove());
  });

  it("uses the same origin as the canonical link in index.html", () => {
    const html = readFileSync(resolve(__dirname, "../../index.html"), "utf8");
    expect(html).toContain(`<link rel="canonical" href="${CANONICAL_ORIGIN}" />`);
  });

  it("points each legal page at its own lowercase, slash-free URL", () => {
    expect(canonicalForPath("/privacy")).toBe(`${CANONICAL_ORIGIN}/privacy`);
    expect(canonicalForPath("/Privacy/")).toBe(`${CANONICAL_ORIGIN}/privacy`);
    expect(canonicalForPath("/TERMS//")).toBe(`${CANONICAL_ORIGIN}/terms`);
  });

  it("keeps the home page for the landing page and unknown paths", () => {
    expect(canonicalForPath("/")).toBe(CANONICAL_ORIGIN);
    expect(canonicalForPath("/pricing")).toBe(CANONICAL_ORIGIN);
  });

  it("updates the existing link on navigation and restores it on the way home", () => {
    const link = document.createElement("link");
    link.rel = "canonical";
    link.href = CANONICAL_ORIGIN;
    document.head.appendChild(link);

    const { unmount } = render(
      <MemoryRouter initialEntries={["/privacy"]}>
        <RouteEffects />
      </MemoryRouter>,
    );
    expect(canonical()).toBe(`${CANONICAL_ORIGIN}/privacy`);
    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
    unmount();

    render(
      <MemoryRouter initialEntries={["/"]}>
        <RouteEffects />
      </MemoryRouter>,
    );
    expect(canonical()).toBe(CANONICAL_ORIGIN);
  });

  it("creates the link when the document has none", () => {
    render(
      <MemoryRouter initialEntries={["/terms"]}>
        <RouteEffects />
      </MemoryRouter>,
    );
    expect(canonical()).toBe(`${CANONICAL_ORIGIN}/terms`);
  });
});
