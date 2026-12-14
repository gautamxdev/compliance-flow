import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

describe("smooth scrolling and reduced motion", () => {
  const css = readFileSync(resolve(__dirname, "../index.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

  it("turns off the global smooth scroll when reduced motion is preferred", () => {
    expect(css).toMatch(/html\s*\{\s*scroll-behavior:\s*smooth;/);

    const blocks = [...css.matchAll(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n\}/g)];
    const disablesSmooth = blocks.some((block) => /html\s*\{\s*scroll-behavior:\s*auto;/.test(block[1]));
    expect(disablesSmooth).toBe(true);
  });
});
