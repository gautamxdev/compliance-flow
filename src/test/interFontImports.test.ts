import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

describe("Inter font imports", () => {
  const css = readFileSync(resolve(__dirname, "../index.css"), "utf8");

  it("imports the Inter weights before the Tailwind directives, so the build keeps the @font-face rules", () => {
    const imports = [...css.matchAll(/@import\s+"@fontsource\/inter\/\d+\.css";/g)];
    expect(imports.map((m) => m[0])).toHaveLength(4);

    const firstTailwind = css.search(/@tailwind\s/);
    expect(firstTailwind).toBeGreaterThan(-1);
    for (const match of imports) {
      expect(match.index).toBeLessThan(firstTailwind);
    }
  });

  it("only has comments, whitespace or other imports ahead of the font imports", () => {
    const before = css.slice(0, css.indexOf('@import "@fontsource/inter/'));
    const stripped = before.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@import\s+[^;]+;/g, "").trim();
    expect(stripped).toBe("");
  });
});
