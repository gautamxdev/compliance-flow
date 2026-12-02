import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  DEFAULT_DESCRIPTION,
  DESCRIPTIONS,
  RouteEffects,
  descriptionForPath,
} from "@/components/RouteEffects";

const description = () =>
  document.head.querySelector('meta[name="description"]')?.getAttribute("content");

describe("route meta description", () => {
  beforeEach(() => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    document.head.querySelectorAll('meta[name="description"]').forEach((m) => m.remove());
  });

  it("keeps the landing description in step with index.html", () => {
    const html = readFileSync(resolve(__dirname, "../../index.html"), "utf8");
    expect(html).toContain(`<meta name="description" content="${DEFAULT_DESCRIPTION}" />`);
  });

  it("gives each legal page its own description, matching path variants", () => {
    expect(descriptionForPath("/privacy")).toBe(DESCRIPTIONS["/privacy"]);
    expect(descriptionForPath("/Privacy/")).toBe(DESCRIPTIONS["/privacy"]);
    expect(descriptionForPath("/TERMS")).toBe(DESCRIPTIONS["/terms"]);
    expect(DESCRIPTIONS["/privacy"]).not.toBe(DEFAULT_DESCRIPTION);
    expect(DESCRIPTIONS["/terms"]).not.toBe(DEFAULT_DESCRIPTION);
    expect(descriptionForPath("/")).toBe(DEFAULT_DESCRIPTION);
    expect(descriptionForPath("/pricing")).toBe(DEFAULT_DESCRIPTION);
  });

  it("updates the existing meta tag for the route and restores it on the way home", () => {
    const meta = document.createElement("meta");
    meta.name = "description";
    meta.content = DEFAULT_DESCRIPTION;
    document.head.appendChild(meta);

    const { unmount } = render(
      <MemoryRouter initialEntries={["/terms"]}>
        <RouteEffects />
      </MemoryRouter>,
    );
    expect(description()).toBe(DESCRIPTIONS["/terms"]);
    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    unmount();

    render(
      <MemoryRouter initialEntries={["/"]}>
        <RouteEffects />
      </MemoryRouter>,
    );
    expect(description()).toBe(DEFAULT_DESCRIPTION);
  });

  it("creates the meta tag when the document has none", () => {
    render(
      <MemoryRouter initialEntries={["/privacy"]}>
        <RouteEffects />
      </MemoryRouter>,
    );
    expect(description()).toBe(DESCRIPTIONS["/privacy"]);
  });
});
