import { useEffect, useState } from "react";

/** Milliseconds from `now` until the next local midnight. */
export function msUntilNextMidnight(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime();
}

/** Local midnight of `date`'s calendar day. */
function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Today's date (local midnight) that rolls over when the calendar day changes,
 * so a page left open overnight does not keep showing yesterday's late/left
 * hints, overdue counts or financial year. Background tabs throttle timers, so
 * the day is also rechecked whenever the tab becomes visible again.
 */
export function useToday(): Date {
  const [today, setToday] = useState(() => startOfDay(new Date()));

  useEffect(() => {
    const sync = () => {
      const now = startOfDay(new Date());
      setToday((prev) => (prev.getTime() === now.getTime() ? prev : now));
    };

    let timer: number;
    const schedule = () => {
      // A small margin so the timer never fires a hair before midnight.
      timer = window.setTimeout(() => {
        sync();
        schedule();
      }, msUntilNextMidnight() + 50);
    };
    schedule();

    const onVisibility = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return today;
}
