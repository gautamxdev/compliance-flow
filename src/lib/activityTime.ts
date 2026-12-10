export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;

const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const absoluteTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** "5 minutes ago", "2 hours ago", "Yesterday", "3 days ago" — measured from `now`. */
export function formatActivityTime(at: Date, now: Date = new Date()): string {
  const diffMs = Math.max(0, now.getTime() - at.getTime());
  let text: string;
  if (diffMs < HOUR_MS) {
    text = relativeTime.format(-Math.max(1, Math.round(diffMs / 60000)), "minute");
  } else if (diffMs < DAY_MS) {
    text = relativeTime.format(-Math.floor(diffMs / HOUR_MS), "hour");
  } else {
    const days = Math.round((startOfDay(now) - startOfDay(at)) / DAY_MS);
    text = relativeTime.format(-Math.max(1, days), "day");
  }
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatActivityTimestamp(at: Date): string {
  return absoluteTime.format(at);
}
