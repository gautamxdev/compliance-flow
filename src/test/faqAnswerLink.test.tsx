import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import FaqSection, { faqAnswerParts } from "@/components/landing/FaqSection";

describe("FAQ answer links", () => {
  it("splits an answer around the first mention of the link text", () => {
    expect(faqAnswerParts("See our Privacy Policy today.", { text: "Privacy Policy", to: "/privacy" })).toEqual([
      { text: "See our " },
      { text: "Privacy Policy", to: "/privacy" },
      { text: " today." },
    ]);
  });

  it("keeps the answer as plain text without a link or a mention", () => {
    expect(faqAnswerParts("Plain answer.")).toEqual([{ text: "Plain answer." }]);
    expect(faqAnswerParts("No mention.", { text: "Privacy Policy", to: "/privacy" })).toEqual([
      { text: "No mention." },
    ]);
  });

  it("links the Privacy Policy from the data question and navigates there", () => {
    render(
      <MemoryRouter initialEntries={["/#faq-data"]}>
        <Routes>
          <Route path="/" element={<FaqSection />} />
          <Route path="/privacy" element={<h1>Privacy page</h1>} />
        </Routes>
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", { name: "Privacy Policy" });
    expect(link).toHaveAttribute("href", "/privacy");
    fireEvent.click(link);
    expect(screen.getByRole("heading", { name: "Privacy page" })).toBeInTheDocument();
  });
});
