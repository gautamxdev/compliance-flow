import { format } from "date-fns";
import { getIndianFinancialYear } from "@/lib/indianFy";

export type SampleTaskStatus = "Filed" | "Pending" | "In Progress";

export type SampleTask = {
  task: string;
  status: SampleTaskStatus;
  assignee: string;
  due: Date;
};

/**
 * Sample filings for the hero dashboard, with statutory-style due dates that
 * fall inside the financial year the dashboard is showing.
 */
export function getSampleDashboardTasks(date: Date = new Date()): SampleTask[] {
  const { startYear } = getIndianFinancialYear(date);
  return [
    { task: "GST R1 - October", status: "Filed", assignee: "Rahul M.", due: new Date(startYear, 10, 11) },
    { task: "GST R1 - November", status: "Pending", assignee: "Priya K.", due: new Date(startYear, 11, 11) },
    { task: "ITR Filing", status: "Filed", assignee: "Amit S.", due: new Date(startYear, 6, 31) },
    { task: "Tax Audit", status: "In Progress", assignee: "Rahul M.", due: new Date(startYear, 8, 30) },
  ];
}

/** Calendar-day compare: open (non-Filed) tasks past their due date. */
export function isOverdue(task: SampleTask, today: Date = new Date()): boolean {
  if (task.status === "Filed") return false;
  const dueDay = new Date(task.due.getFullYear(), task.due.getMonth(), task.due.getDate());
  const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return dueDay.getTime() < todayDay.getTime();
}

/** How far ahead the "Due soon" view looks, in calendar days (today included). */
export const DUE_SOON_DAYS = 7;

/** Open (non-Filed) tasks due today or within the next DUE_SOON_DAYS days. Overdue ones are not "soon". */
export function isDueSoon(task: SampleTask, today: Date = new Date()): boolean {
  if (task.status === "Filed") return false;
  const days = calendarDaysBetween(today, task.due);
  return days >= 0 && days <= DUE_SOON_DAYS;
}

/** "11 Nov 2026" — the compact due-date style used across the dashboard. */
export function formatDueDate(date: Date): string {
  return format(date, "d MMM yyyy");
}

/** yyyy-mm-dd for <time dateTime>, built from local date parts. */
export function toIsoDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

/** Whole calendar days from `from` to `to` (local midnight). Negative means `to` is earlier. */
export function calendarDaysBetween(from: Date, to: Date): number {
  const a = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const b = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

/**
 * Compact relative due label for open filings:
 * "3 days late", "due today", "due tomorrow", "in 12 days".
 * Filed tasks return null — the due date alone is enough.
 */
export function dueRelativeLabel(task: SampleTask, today: Date = new Date()): string | null {
  if (task.status === "Filed") return null;
  const days = calendarDaysBetween(today, task.due);
  if (days < 0) {
    const n = Math.abs(days);
    return n === 1 ? "1 day late" : `${n} days late`;
  }
  if (days === 0) return "due today";
  if (days === 1) return "due tomorrow";
  return `in ${days} days`;
}

export type DueSort = "none" | "asc" | "desc";

/** Header click cycle for the Due column: default order → earliest first → latest first → default. */
export function nextDueSort(current: DueSort): DueSort {
  if (current === "none") return "asc";
  if (current === "asc") return "desc";
  return "none";
}

/**
 * Order tasks by due date without mutating the input. "none" keeps the
 * original order; ties keep their original relative order (stable sort).
 */
export function sortTasksByDue(tasks: SampleTask[], sort: DueSort): SampleTask[] {
  if (sort === "none") return tasks;
  const dir = sort === "asc" ? 1 : -1;
  return [...tasks].sort((a, b) => dir * (a.due.getTime() - b.due.getTime()));
}

export type FilingScope = "all" | "open" | "due-soon" | "overdue";

/**
 * Narrow the sample filings to the chosen scope: everything, open (not Filed),
 * open ones due within the next week, or overdue open ones.
 */
export function filterTasksByScope(
  tasks: SampleTask[],
  scope: FilingScope,
  today: Date = new Date(),
): SampleTask[] {
  if (scope === "open") return tasks.filter((task) => task.status !== "Filed");
  if (scope === "due-soon") return tasks.filter((task) => isDueSoon(task, today));
  if (scope === "overdue") return tasks.filter((task) => isOverdue(task, today));
  return tasks;
}

/** How many sample filings are still open (anything not Filed). */
export function countOpenTasks(tasks: SampleTask[]): number {
  return tasks.reduce((n, task) => (task.status === "Filed" ? n : n + 1), 0);
}

/**
 * Search query as one lower-case phrase: trimmed, hyphens, underscores and
 * dashes read as spaces (so "gst-r1" is "gst r1"), inner whitespace collapsed.
 */
function normaliseQuery(query: string): string {
  return query.replace(/[-_\u2010-\u2015]+/g, " ").trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Case-insensitive match on task name or assignee. Each word of the query is
 * matched on its own, so "gst november" finds "GST R1 - November" and
 * "rahul audit" finds Rahul's Tax Audit. Hyphens count as spaces on both
 * sides, so "gst-r1" or "tax-audit" finds the same filings as "gst r1".
 * Blank queries keep every task; extra whitespace in the query is ignored.
 */
export function filterTasksByQuery(tasks: SampleTask[], query: string): SampleTask[] {
  const needle = normaliseQuery(query);
  if (!needle) return tasks;
  const words = needle.split(" ");
  return tasks.filter((task) => {
    const haystack = normaliseQuery(`${task.task}\n${task.assignee}`);
    return words.every((word) => haystack.includes(word));
  });
}

/**
 * Summary line for the rows currently shown: "1 task", "4 tasks", "2 open",
 * "1 due soon", "1 overdue". Only the "all" scope uses a noun that needs a plural.
 */
export function visibleCountLabel(count: number, scope: FilingScope): string {
  if (scope === "open") return `${count} open`;
  if (scope === "due-soon") return `${count} due soon`;
  if (scope === "overdue") return `${count} overdue`;
  return count === 1 ? "1 task" : `${count} tasks`;
}

export type MatchSegment = { text: string; match: boolean };

/**
 * Split `text` into plain and matching pieces for the search query, using the
 * same normalisation as filterTasksByQuery (trimmed, collapsed whitespace,
 * case-insensitive). The whole phrase and each of its words are marked, and
 * touching or overlapping matches are merged into one piece. A blank query
 * returns the whole text as one plain piece.
 */
export function splitByQuery(text: string, query: string): MatchSegment[] {
  const needle = normaliseQuery(query);
  if (!needle) return [{ text, match: false }];
  const haystack = text.toLowerCase();
  const marked = new Array<boolean>(text.length).fill(false);
  const terms = new Set([needle, ...needle.split(" ")]);
  for (const term of terms) {
    let at = haystack.indexOf(term);
    while (at !== -1) {
      marked.fill(true, at, at + term.length);
      at = haystack.indexOf(term, at + term.length);
    }
  }
  const segments: MatchSegment[] = [];
  let start = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || marked[i] !== marked[start]) {
      segments.push({ text: text.slice(start, i), match: marked[start] });
      start = i;
    }
  }
  return segments;
}

/**
 * Leading characters that make Excel, Sheets and LibreOffice treat a cell as a
 * formula (OWASP "CSV injection").
 */
const CSV_FORMULA_TRIGGER = /^[=+\-@\t\r]/;

/**
 * Quote a CSV field when it holds a comma, quote or line break (RFC 4180).
 * A value that would open as a formula is prefixed with an apostrophe so a
 * task or assignee name like "=HYPERLINK(...)" is shown as text, not run.
 */
export function csvField(value: string): string {
  const safe = CSV_FORMULA_TRIGGER.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/**
 * CSV for the filings currently on screen, in the order shown. Dates are
 * yyyy-mm-dd so spreadsheets sort them correctly; open filings carry their
 * late/left hint.
 */
export function tasksToCsv(tasks: SampleTask[], today: Date = new Date()): string {
  const rows = [
    ["Task", "Status", "Assigned", "Due", "Note"],
    ...tasks.map((task) => [
      task.task,
      task.status,
      task.assignee,
      toIsoDate(task.due),
      dueRelativeLabel(task, today) ?? "",
    ]),
  ];
  return rows.map((row) => row.map(csvField).join(",")).join("\r\n") + "\r\n";
}

/**
 * How long the CSV blob URL stays alive after the download starts. Revoking it
 * in the same tick as click() can cancel the download in Safari and Firefox,
 * which fetch the blob asynchronously.
 */
export const CSV_URL_REVOKE_DELAY_MS = 1000;

/** Longest search text kept in a CSV file name, so a pasted query can't make an unwieldy name. */
const CSV_QUERY_SLUG_MAX = 40;

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * "sharma-enterprises-fy-2026-27-filings.csv" from the client and FY label.
 * A narrowed scope is named in the file ("...-overdue-filings.csv") so an
 * export of only some filings is not mistaken for the full list. A search is
 * named the same way ("...-matching-rahul-filings.csv"), since a searched
 * export also holds only some of the filings.
 */
export function filingsCsvFileName(
  client: string,
  fyLabel: string,
  scope: FilingScope = "all",
  query: string = "",
): string {
  const querySlug = slugify(query).slice(0, CSV_QUERY_SLUG_MAX).replace(/-+$/g, "");
  const slug = slugify(
    `${client} ${fyLabel} ${scope === "all" ? "" : scope} ${querySlug ? `matching ${querySlug}` : ""}`,
  );
  return `${slug}-filings.csv`;
}

/**
 * True when the search box holds exactly this person's name (same
 * normalisation as filterTasksByQuery), i.e. the table is showing their filings.
 */
export function isQueryForAssignee(query: string, assignee: string): boolean {
  const needle = normaliseQuery(query);
  return needle !== "" && needle === assignee.trim().replace(/\s+/g, " ").toLowerCase();
}

export type DashboardView = { scope: FilingScope; sort: DueSort; query: string };

export const DEFAULT_DASHBOARD_VIEW: DashboardView = { scope: "all", sort: "none", query: "" };

const VIEW_PARAMS = { scope: "filter", sort: "due", query: "q" } as const;
const SCOPES: readonly FilingScope[] = ["all", "open", "due-soon", "overdue"];
const SORTS: readonly DueSort[] = ["none", "asc", "desc"];

/**
 * Canonical form of a hand-typed or re-cased param value: trimmed, lower-case,
 * with spaces and underscores as hyphens ("Due Soon", "due_soon" → "due-soon").
 */
function normaliseViewParam(value: string | null): string | null {
  if (value === null) return null;
  return value.trim().toLowerCase().replace(/[\s_]+/g, "-");
}

/**
 * Read a dashboard view from a URL query string; unknown values fall back to
 * the default view. Filter and sort values are matched loosely, so a link
 * typed as "?filter=Overdue" or "?filter=due+soon" still opens that view.
 */
export function parseDashboardView(search: string): DashboardView {
  const params = new URLSearchParams(search);
  const scope = normaliseViewParam(params.get(VIEW_PARAMS.scope)) as FilingScope | null;
  const sort = normaliseViewParam(params.get(VIEW_PARAMS.sort)) as DueSort | null;
  return {
    scope: scope && SCOPES.includes(scope) ? scope : DEFAULT_DASHBOARD_VIEW.scope,
    sort: sort && SORTS.includes(sort) ? sort : DEFAULT_DASHBOARD_VIEW.sort,
    query: params.get(VIEW_PARAMS.query) ?? "",
  };
}

/**
 * Query string ("?filter=open&q=gst", or "" for the default view) that keeps
 * any unrelated params already in `search`. Default values are left out.
 */
export function dashboardViewSearch(view: DashboardView, search: string = ""): string {
  const params = new URLSearchParams(search);
  const set = (key: string, value: string, fallback: string) => {
    if (value === fallback) params.delete(key);
    else params.set(key, value);
  };
  set(VIEW_PARAMS.scope, view.scope, DEFAULT_DASHBOARD_VIEW.scope);
  set(VIEW_PARAMS.sort, view.sort, DEFAULT_DASHBOARD_VIEW.sort);
  set(VIEW_PARAMS.query, view.query.trim() === "" ? "" : view.query, "");
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

/** Absolute link that reopens the dashboard in `view`, scrolled to the sample dashboard. */
export function dashboardViewUrl(view: DashboardView, href: string = window.location.href): string {
  const url = new URL(href);
  url.search = dashboardViewSearch(view, url.search);
  url.hash = "sample-dashboard";
  return url.toString();
}
