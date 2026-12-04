import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import { isPlainLeftClick } from "@/lib/clicks";

const base = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false };

describe("isPlainLeftClick", () => {
  it("accepts only an unmodified primary click", () => {
    expect(isPlainLeftClick(base)).toBe(true);
    expect(isPlainLeftClick({ ...base, metaKey: true })).toBe(false);
    expect(isPlainLeftClick({ ...base, ctrlKey: true })).toBe(false);
    expect(isPlainLeftClick({ ...base, shiftKey: true })).toBe(false);
    expect(isPlainLeftClick({ ...base, altKey: true })).toBe(false);
    expect(isPlainLeftClick({ ...base, button: 1 })).toBe(false);
    expect(isPlainLeftClick({ ...base, defaultPrevented: true })).toBe(false);
  });
});

describe("in-page nav links with modifier keys", () => {
  let scrollIntoView: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    document.body.innerHTML = "";
    for (const id of ["faq", "problem"]) {
      const el = document.createElement("section");
      el.id = id;
      scrollIntoView = scrollIntoView ?? vi.fn();
      el.scrollIntoView = scrollIntoView;
      document.body.appendChild(el);
    }
    scrollIntoView.mockClear();
  });

  it("lets Ctrl/Cmd-click on the footer FAQ link open normally", () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);
    const link = screen.getByRole("link", { name: "FAQ" });
    expect(fireEvent.click(link, { ctrlKey: true })).toBe(true);
    expect(fireEvent.click(link, { metaKey: true })).toBe(true);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("lets Shift-click on a header section link open normally, plain click still scrolls", () => {
    render(<MemoryRouter><Header /></MemoryRouter>);
    const link = screen.getByRole("link", { name: "The Problem" });
    expect(fireEvent.click(link, { shiftKey: true })).toBe(true);
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(fireEvent.click(link)).toBe(false);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });
});
