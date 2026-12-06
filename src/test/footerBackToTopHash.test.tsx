import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Footer from "@/components/landing/Footer";

describe("footer back to top and the URL hash", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
    vi.restoreAllMocks();
  });

  const clickBackToTop = () => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Back to top" }));
  };

  it("drops a section hash but keeps the dashboard query, without a new history entry", () => {
    window.history.replaceState({ key: "x" }, "", "/?filter=overdue#faq-pricing");
    const length = window.history.length;

    clickBackToTop();

    expect(window.location.pathname).toBe("/");
    expect(window.location.search).toBe("?filter=overdue");
    expect(window.location.hash).toBe("");
    expect(window.history.length).toBe(length);
    expect(window.history.state).toEqual({ key: "x" });
  });

  it("leaves the address alone when there is no hash", () => {
    window.history.replaceState(null, "", "/?q=gst");
    const replaceState = vi.spyOn(window.history, "replaceState");

    clickBackToTop();

    expect(replaceState).not.toHaveBeenCalled();
    expect(window.location.search).toBe("?q=gst");
  });
});
