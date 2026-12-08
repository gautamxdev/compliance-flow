import { describe, it, expect, afterEach, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Footer from "@/components/landing/Footer";

const renderFooter = () =>
  render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>,
  );

describe("footer copyright year", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the current year", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 1, 12, 0, 0));
    renderFooter();
    expect(screen.getByText(/© 2026 FirmOps/)).toBeInTheDocument();
  });

  it("moves to the new year at midnight on 31 December for a page left open", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 0));
    renderFooter();
    expect(screen.getByText(/© 2026 FirmOps/)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2 * 60_000);
    });
    expect(screen.getByText(/© 2027 FirmOps/)).toBeInTheDocument();
    expect(screen.queryByText(/© 2026 FirmOps/)).not.toBeInTheDocument();
  });

  it("catches up when a background tab is shown again in the new year", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 31, 18, 0, 0));
    renderFooter();

    vi.setSystemTime(new Date(2027, 0, 2, 9, 0, 0));
    act(() => {
      fireEvent(document, new Event("visibilitychange"));
    });
    expect(screen.getByText(/© 2027 FirmOps/)).toBeInTheDocument();
  });
});
