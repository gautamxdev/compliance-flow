import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import CTASection from "@/components/landing/CTASection";

describe("CTA section", () => {
  it("is a region named by its heading", () => {
    render(<CTASection />);
    const region = screen.getByRole("region", { name: "Ready to structure your firm?" });
    expect(region).toHaveAttribute("id", "cta");
  });
});
