import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import FaqSection, { faqIdFromHash } from "@/components/landing/FaqSection";

describe("FAQ deep links from encoded or re-cased hashes", () => {
  it("decodes percent-escapes and ignores case", () => {
    expect(faqIdFromHash("#faq%2Ddata")).toBe("faq-data");
    expect(faqIdFromHash("#FAQ-Tally")).toBe("faq-tally");
    expect(faqIdFromHash("#Faq%2DEarly%2DAccess")).toBe("faq-early-access");
  });

  it("does not throw on a malformed escape", () => {
    expect(faqIdFromHash("#faq-%E0")).toBeUndefined();
  });

  it("still ignores hashes that are not FAQ items", () => {
    expect(faqIdFromHash("#FAQ")).toBeUndefined();
    expect(faqIdFromHash("#faq%2Dmissing")).toBeUndefined();
  });

  it("opens the answer a re-cased link points at", () => {
    render(
      <MemoryRouter initialEntries={["/#FAQ-Who"]}>
        <FaqSection />
      </MemoryRouter>,
    );
    expect(screen.getByRole("button", { name: /Who is FirmOps built for/i })).toHaveAttribute(
      "data-state",
      "open",
    );
  });
});
