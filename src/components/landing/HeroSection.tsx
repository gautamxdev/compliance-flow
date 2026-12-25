import { Button } from "@/components/ui/button";
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpDown, Check, Download, Link2, RotateCcw, Search, X } from "lucide-react";
import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { prefersReducedMotion, scrollToId } from "@/lib/scrollToId";
import { getIndianFinancialYear } from "@/lib/indianFy";
import { useToday } from "@/hooks/useToday";
import {
  countOpenTasks,
  CSV_URL_REVOKE_DELAY_MS,
  dashboardViewSearch,
  dashboardViewUrl,
  dueRelativeLabel,
  filingsCsvFileName,
  filterTasksByQuery,
  isQueryForAssignee,
  filterTasksByScope,
  formatDueDate,
  getSampleDashboardTasks,
  isDueSoon,
  isOverdue,
  nextDueSort,
  parseDashboardView,
  sortTasksByDue,
  splitByQuery,
  tasksToCsv,
  toIsoDate,
  visibleCountLabel,
  type DueSort,
  type FilingScope,
  type SampleTaskStatus,
} from "@/lib/sampleDashboard";

const STATUS_BADGE_CLASS: Record<SampleTaskStatus, string> = {
  Filed: "bg-success/10 text-success",
  Pending: "bg-warning/10 text-warning",
  "In Progress": "bg-muted text-text-secondary",
};

const SAMPLE_CLIENTS = ["Sharma Enterprises", "Patel Industries", "Kumar & Sons"] as const;
/** The client whose filings the sample table shows. */
const CURRENT_CLIENT: (typeof SAMPLE_CLIENTS)[number] = "Sharma Enterprises";

const FILING_SCOPES: { value: FilingScope; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open only" },
  { value: "due-soon", label: "Due soon" },
  { value: "overdue", label: "Overdue" },
];

const SCOPE_CAPTION: Record<FilingScope, string> = {
  all: "all filings",
  open: "open filings only",
  "due-soon": "open filings due in the next 7 days",
  overdue: "overdue filings only",
};

const SORT_CAPTION: Record<DueSort, string> = {
  none: "in default order",
  asc: "sorted by due date, earliest first",
  desc: "sorted by due date, latest first",
};

/** Visible label for the due-date sort control shown while the Due column is hidden (below lg). */
const COMPACT_SORT_LABEL: Record<DueSort, string> = {
  none: "Sort by due",
  asc: "Due: earliest first",
  desc: "Due: latest first",
};

/** What the next click on the Due header will do, keyed by the current sort. */
const DUE_SORT_HINT: Record<DueSort, string> = {
  none: "Click to sort by due date, earliest first.",
  asc: "Click to sort by due date, latest first.",
  desc: "Click to restore the default order.",
};

const EMPTY_SCOPE_MESSAGE: Record<FilingScope, string> = {
  all: "No filings yet.",
  open: "Every filing is done.",
  "due-soon": "Nothing due in the next 7 days.",
  overdue: "Nothing overdue. Every open filing is on schedule.",
};

/** Wrap the part of a name that matches the dashboard search in <mark>. */
const Highlighted = ({ text, query }: { text: string; query: string }) => (
  <>
    {splitByQuery(text, query).map((segment, i) =>
      segment.match ? (
        <mark key={i} className="rounded-sm bg-warning/20 px-px text-inherit">
          {segment.text}
        </mark>
      ) : (
        segment.text
      ),
    )}
  </>
);

const LINK_COPIED_RESET_MS = 2000;

const HeroSection = () => {
  const dashboardRef = useRef<HTMLDivElement>(null);

  const cardRef = useRef<HTMLDivElement>(null);
  // Tilt and glow position move together, so keep them in one state update.
  const [pointer, setPointer] = useState({ rotateX: 0, rotateY: 0, bgX: 50, bgY: 50 });
  const tilt = pointer;
  const bgPos = { x: pointer.bgX, y: pointer.bgY };
  const [isHovering, setIsHovering] = useState(false);
  const frameRef = useRef<number | null>(null);
  const lastPointerRef = useRef<{ clientX: number; clientY: number } | null>(null);
  // Touch and pen taps are followed by emulated mouse events with no matching
  // mouseleave, which would leave the card tilted and glowing after a tap.
  const nonMousePointerRef = useRef(false);
  // One "today" for counts, filters, late/left hints, the FY label and the CSV,
  // so they never disagree; it rolls over at midnight on a page left open.
  const today = useToday();
  const currentFy = getIndianFinancialYear(today).label;
  const tasks = useMemo(() => getSampleDashboardTasks(today), [today]);
  const overdueCount = useMemo(() => tasks.filter((task) => isOverdue(task, today)).length, [tasks, today]);
  const openCount = useMemo(() => countOpenTasks(tasks), [tasks]);
  const dueSoonCount = useMemo(() => tasks.filter((task) => isDueSoon(task, today)).length, [tasks, today]);
  // How many filings each chip would show, before the search narrows it further.
  const scopeCounts: Record<FilingScope, number> = {
    all: tasks.length,
    open: openCount,
    "due-soon": dueSoonCount,
    overdue: overdueCount,
  };
  // A shared or refreshed link reopens the same filter, sort and search.
  const [initialView] = useState(() => parseDashboardView(window.location.search));
  const [filingScope, setFilingScope] = useState<FilingScope>(initialView.scope);
  const [dueSort, setDueSort] = useState<DueSort>(initialView.sort);
  const [query, setQuery] = useState(initialView.query);

  useEffect(() => {
    const { pathname, search, hash } = window.location;
    const next = dashboardViewSearch({ scope: filingScope, sort: dueSort, query }, search);
    if (next === search) return;
    window.history.replaceState(window.history.state, "", `${pathname}${next}${hash}`);
  }, [filingScope, dueSort, query]);
  const hasQuery = query.trim() !== "";
  const visibleTasks = useMemo(
    () => sortTasksByDue(filterTasksByQuery(filterTasksByScope(tasks, filingScope, today), query), dueSort),
    [tasks, filingScope, query, dueSort, today],
  );
  const isCustomView = filingScope !== "all" || dueSort !== "none" || hasQuery;
  const resetView = () => {
    setFilingScope("all");
    setDueSort("none");
    setQuery("");
    // Reset view only exists while the view is custom, so it disappears on
    // click; keep keyboard focus in the dashboard instead of dropping it to
    // the page.
    searchRef.current?.focus();
  };
  const exportCsv = () => {
    const blob = new Blob([tasksToCsv(visibleTasks, today)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filingsCsvFileName(CURRENT_CLIENT, currentFy, filingScope, query);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), CSV_URL_REVOKE_DELAY_MS);
  };
  const [linkCopied, setLinkCopied] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
    },
    [],
  );
  const copyViewLink = async () => {
    const url = dashboardViewUrl({ scope: filingScope, sort: dueSort, query });
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => {
        copiedTimerRef.current = null;
        setLinkCopied(false);
      }, LINK_COPIED_RESET_MS);
    } catch {
      window.prompt("Copy this link:", url);
    }
  };
  const DueSortIcon = dueSort === "asc" ? ArrowUp : dueSort === "desc" ? ArrowDown : ArrowUpDown;

  const searchRef = useRef<HTMLInputElement>(null);
  const allScopeRef = useRef<HTMLButtonElement>(null);

  // "/" jumps to the dashboard search, unless the visitor is already typing somewhere.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }
      const input = searchRef.current;
      if (!input) return;
      e.preventDefault();
      input.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const cancelPendingFrame = useCallback(() => {
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  useEffect(() => cancelPendingFrame, [cancelPendingFrame]);

  const handlePointerType = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    nonMousePointerRef.current = e.pointerType === "touch" || e.pointerType === "pen";
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || nonMousePointerRef.current || prefersReducedMotion()) return;

    lastPointerRef.current = { clientX: e.clientX, clientY: e.clientY };
    // Mouse events can fire several times per frame; render at most once per frame.
    if (frameRef.current !== null) return;

    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = null;
      const card = cardRef.current;
      const last = lastPointerRef.current;
      if (!card || !last) return;

      const rect = card.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = last.clientX - rect.left;
      const y = last.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      setPointer({
        rotateY: ((x - centerX) / centerX) * 4,
        rotateX: ((centerY - y) / centerY) * 4,
        bgX: (x / rect.width) * 100,
        bgY: (y / rect.height) * 100,
      });
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    // Drop any queued frame so a late update can't re-tilt the card after leave.
    cancelPendingFrame();
    lastPointerRef.current = null;
    setPointer((prev) => ({ ...prev, rotateX: 0, rotateY: 0 }));
    setIsHovering(false);
  }, [cancelPendingFrame]);

  const handleMouseEnter = useCallback(() => {
    if (nonMousePointerRef.current || prefersReducedMotion()) return;
    setIsHovering(true);
  }, []);

  // Shine keyframes live in src/index.css (.animate-hero-shine)
  return (
    <section className="pt-32 pb-20 md:pt-40 md:pb-28">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.1] tracking-tight mb-6 animate-fade-in motion-reduce:animate-none">
            A structured workspace for CA firms to run compliance work without chaos.
          </h1>
          
          <p className="text-lg md:text-xl text-text-secondary leading-relaxed mb-10 max-w-2xl animate-fade-in motion-reduce:animate-none" style={{ animationDelay: "0.1s" }}>
            Clients, financial years, filings, and documents — all connected logically.
            <br />
            No folders. No Excel trackers. No guesswork.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 animate-fade-in motion-reduce:animate-none" style={{ animationDelay: "0.2s" }}>
            <Button
              type="button"
              size="lg"
              className="
                relative overflow-hidden
                h-12 px-8 text-base
                bg-primary text-primary-foreground
                shadow-[0_0_0_0_hsl(260_90%_70%/0.0)]
                hover:shadow-[0_0_24px_-4px_hsl(260_90%_70%/0.45)]
                transition-shadow duration-300
              "
              onClick={() => scrollToId("cta")}
            >
              <span className="relative z-10 flex items-center">
                Request early access
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </span>

              {/* moving light */}
              <span
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute inset-0
                  bg-gradient-to-r
                  from-transparent
                  via-white/60
                  to-transparent
                  -translate-x-full
                  animate-hero-shine
                "
              />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-12 px-8 text-base"
              onClick={() => scrollToId("core-idea")}
            >
              See how it works
            </Button>
          </div>
        </div>

<div
  ref={dashboardRef}
  id="sample-dashboard"
  role="region"
  aria-labelledby="sample-dashboard-title"
  className="mt-16 md:mt-20 scroll-mt-32"
  style={{ perspective: "900px" }}
>
  {/* OUTER WRAPPER = BORDER */}
  <div
    ref={cardRef}
    onMouseMove={handleMouseMove}
    onMouseLeave={handleMouseLeave}
    onMouseEnter={handleMouseEnter}
    onPointerDown={handlePointerType}
    onPointerMove={handlePointerType}
    className="relative rounded-xl"
   style={{
  transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
  transition: "transform 120ms ease-out",
  padding: "4px",
background: isHovering
  ? `
radial-gradient(
  120% 120% at ${bgPos.x}% ${bgPos.y}%,
  hsl(210 100% 98%),
  hsl(230 90% 82%),
  hsl(260 85% 65%)
)
  `
  : "hsl(220 13% 90%)",
}}
  >
    {/* REAL CARD */}
    <div
      className="bg-card rounded-[11px] shadow-sm overflow-hidden"
      style={{
        boxShadow: isHovering
          ? "0 8px 28px -8px hsl(220 15% 20% / 0.14)"
          : "0 1px 3px 0 hsl(220 15% 20% / 0.04)",
        transition: "box-shadow 160ms ease-out",
      }}
    >

            {/* Window Controls */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-divider bg-muted/30">
              <div className="flex gap-1.5" aria-hidden="true">
                <div className="w-3 h-3 rounded-full bg-[hsl(0,72%,51%)]"></div>
                <div className="w-3 h-3 rounded-full bg-[hsl(45,93%,47%)]"></div>
                <div className="w-3 h-3 rounded-full bg-[hsl(142,71%,45%)]"></div>
              </div>
              <div className="flex-1 text-center">
                {/* Names the sample dashboard region for screen readers and the landmarks list. */}
                <span id="sample-dashboard-title" className="text-xs text-text-tertiary">
                  FirmOps — Sample client dashboard
                </span>
              </div>
            </div>
            
            {/* Sidebar + Content */}
            <div className="flex">
              {/* Sidebar */}
              <div className="w-56 border-r border-divider bg-muted/20 p-4 hidden md:block">
                <div className="space-y-1">
                  <div className="px-3 py-2 bg-accent rounded-md text-sm font-medium">All Clients</div>
                  <div className="px-3 py-2 text-sm text-text-secondary hover:bg-accent/50 rounded-md">{currentFy}</div>
                  <button
                    type="button"
                    aria-pressed={filingScope === "open"}
                    aria-label={`Pending Filings, ${openCount} open`}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      filingScope === "open" ? "bg-accent/60 font-medium text-text-primary" : "text-text-secondary"
                    }`}
                    onClick={() => setFilingScope(filingScope === "open" ? "all" : "open")}
                  >
                    Pending Filings
                    <span
                      aria-hidden="true"
                      className="ml-2 inline-flex min-w-5 justify-center rounded-full bg-warning/10 px-1.5 text-xs font-medium text-warning"
                      data-testid="pending-filings-count"
                    >
                      {openCount}
                    </span>
                  </button>
                  <div className="px-3 py-2 text-sm text-text-secondary hover:bg-accent/50 rounded-md">Notices</div>
                </div>
                <div className="mt-6 pt-4 border-t border-divider">
                  <p id="sample-clients-label" className="text-xs text-text-tertiary uppercase tracking-wide mb-2 px-3">Clients</p>
                  {/* Show which client the table belongs to, visually and for screen readers. */}
                  <ul className="space-y-1" aria-labelledby="sample-clients-label">
                    {SAMPLE_CLIENTS.map((client) => {
                      const current = client === CURRENT_CLIENT;
                      return (
                        <li
                          key={client}
                          aria-current={current ? "true" : undefined}
                          className={`rounded-md px-3 py-1.5 text-sm ${
                            current ? "bg-accent/60 font-medium text-text-primary" : "text-text-secondary"
                          }`}
                        >
                          {client}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* Main Content - Table */}
              <div className="flex-1 p-6">
                <div className="flex flex-col gap-3 mb-4 sm:flex-row sm:items-center sm:justify-between">
                  <h3 className="font-medium">{CURRENT_CLIENT} — {currentFy}</h3>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                      <Search
                        aria-hidden="true"
                        className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-tertiary"
                      />
                      <input
                        ref={searchRef}
                        type="search"
                        aria-keyshortcuts="/"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Escape" && query) {
                            e.preventDefault();
                            setQuery("");
                          }
                        }}
                        placeholder="Search tasks or people"
                        title="Press / to search"
                        aria-label="Search filings by task or assignee"
                        className="h-7 w-44 rounded-md border border-border bg-background pl-7 pr-7 text-xs text-text-primary placeholder:text-text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:appearance-none"
                      />
                      {/* Same clear control in every browser (Firefox has no native one). */}
                      {query ? (
                        <button
                          type="button"
                          aria-label="Clear search text"
                          className="absolute right-1 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-text-tertiary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          onClick={() => {
                            setQuery("");
                            searchRef.current?.focus();
                          }}
                        >
                          <X aria-hidden="true" className="h-3 w-3" />
                        </button>
                      ) : null}
                    </div>
                    <div
                      className="inline-flex rounded-md border border-border bg-muted/40 p-0.5"
                      role="group"
                      aria-label="Filter filings"
                    >
                      {FILING_SCOPES.map(({ value, label }) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={filingScope === value}
                          className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                            filingScope === value
                              ? "bg-background text-text-primary shadow-sm"
                              : "text-text-secondary hover:text-text-primary"
                          }`}
                          aria-describedby={`scope-count-${value}`}
                          ref={value === "all" ? allScopeRef : undefined}
                          onClick={() => setFilingScope(value)}
                        >
                          {label}
                          <span
                            aria-hidden="true"
                            className="ml-1 tabular-nums text-text-tertiary"
                            data-testid={`scope-count-${value}`}
                          >
                            {scopeCounts[value]}
                          </span>
                        </button>
                      ))}
                      {/* Keep chip names short for voice control; read each count as a description. */}
                      {FILING_SCOPES.map(({ value }) => (
                        <span key={value} id={`scope-count-${value}`} className="sr-only">
                          {scopeCounts[value] === 1 ? "1 filing" : `${scopeCounts[value]} filings`}
                        </span>
                      ))}
                    </div>
                    {/* The Due column, and its sort button, is hidden below lg. Offer the
                        same sort cycle here so phones and tablets can reorder by due date. */}
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded text-xs text-text-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
                      aria-label={`${COMPACT_SORT_LABEL[dueSort]}. ${DUE_SORT_HINT[dueSort]}`}
                      title={DUE_SORT_HINT[dueSort]}
                      data-testid="compact-due-sort"
                      onClick={() => setDueSort(nextDueSort)}
                    >
                      <DueSortIcon aria-hidden="true" className="h-3 w-3" />
                      {COMPACT_SORT_LABEL[dueSort]}
                    </button>
                    <span className="text-xs text-text-tertiary" aria-live="polite">
                      <span data-testid="visible-count">
                        {visibleCountLabel(visibleTasks.length, filingScope)}
                      </span>
                      {overdueCount > 0 && filingScope !== "overdue" ? (
                        <>
                          {" · "}
                          {/* Shortcut to the Overdue view from the summary line. */}
                          <button
                            type="button"
                            className="rounded font-medium text-destructive underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            aria-label={`Show ${overdueCount} overdue ${overdueCount === 1 ? "filing" : "filings"}`}
                            onClick={() => setFilingScope("overdue")}
                          >
                            {overdueCount} overdue
                          </button>
                        </>
                      ) : null}
                    </span>
                    {isCustomView ? (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded text-xs text-text-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={resetView}
                      >
                        <RotateCcw aria-hidden="true" className="h-3 w-3" />
                        Reset view
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded text-xs text-text-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                      disabled={visibleTasks.length === 0}
                      title="Download the filings shown as a CSV file"
                      onClick={exportCsv}
                    >
                      <Download aria-hidden="true" className="h-3 w-3" />
                      Export CSV
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded text-xs text-text-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label="Copy link to this view"
                      onClick={copyViewLink}
                    >
                      {linkCopied ? (
                        <Check aria-hidden="true" className="h-3 w-3" />
                      ) : (
                        <Link2 aria-hidden="true" className="h-3 w-3" />
                      )}
                      {linkCopied ? "Link copied" : "Copy link"}
                    </button>
                    <span role="status" className="sr-only">
                      {linkCopied ? "Link to this dashboard view copied to clipboard" : ""}
                    </span>
                  </div>
                </div>
                
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    {/* Tell screen reader users which client, year, filter and order they are hearing. */}
                    <caption className="sr-only" data-testid="sample-dashboard-caption">
                      {CURRENT_CLIENT} filings for {currentFy}: {SCOPE_CAPTION[filingScope]},{" "}
                      {hasQuery ? `matching "${query.trim()}", ` : ""}
                      {SORT_CAPTION[dueSort]}.
                    </caption>
                    <thead className="bg-muted/50">
                      <tr>
                        <th scope="col" className="text-left px-4 py-2.5 font-medium text-text-secondary">Task</th>
                        <th scope="col" className="text-left px-4 py-2.5 font-medium text-text-secondary hidden sm:table-cell">Status</th>
                        <th scope="col" className="text-left px-4 py-2.5 font-medium text-text-secondary hidden md:table-cell">Assigned</th>
                        <th
                          scope="col"
                          aria-sort={
                            dueSort === "asc" ? "ascending" : dueSort === "desc" ? "descending" : "none"
                          }
                          className="text-left px-4 py-2.5 font-medium text-text-secondary hidden lg:table-cell"
                        >
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            aria-describedby="due-sort-hint"
                            title={DUE_SORT_HINT[dueSort]}
                            onClick={() => setDueSort(nextDueSort)}
                          >
                            Due
                            <DueSortIcon aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                          {/* The icon alone doesn't say what the next click does. */}
                          <span id="due-sort-hint" className="sr-only">
                            {DUE_SORT_HINT[dueSort]}
                          </span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleTasks.length === 0 ? (
                        <tr className="border-t border-divider">
                          <td colSpan={4} className="px-4 py-6 text-center text-sm text-text-secondary">
                            {hasQuery ? (
                              <>
                                <p>No filings match &ldquo;{query.trim()}&rdquo;.</p>
                                <button
                                  type="button"
                                  className="mt-2 rounded text-xs font-medium text-text-primary underline underline-offset-2 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  onClick={() => {
                                    setQuery("");
                                    // This button goes away with the empty
                                    // result, so hand focus to the search box,
                                    // as the search's own clear button does.
                                    searchRef.current?.focus();
                                  }}
                                >
                                  Clear search
                                </button>
                              </>
                            ) : (
                              <p>{EMPTY_SCOPE_MESSAGE[filingScope]}</p>
                            )}
                            {/* A narrowed view with no rows is a dead end; offer the way back. */}
                            {!hasQuery && filingScope !== "all" ? (
                              <button
                                type="button"
                                className="mt-2 rounded text-xs font-medium text-text-primary underline underline-offset-2 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={() => {
                                  setFilingScope("all");
                                  // This button goes away once every filing is
                                  // shown; move focus to the All chip it chose.
                                  allScopeRef.current?.focus();
                                }}
                              >
                                Show all filings
                              </button>
                            ) : null}
                          </td>
                        </tr>
                      ) : null}
                      {visibleTasks.map((row) => {
                        const overdue = isOverdue(row, today);
                        const relative = dueRelativeLabel(row, today);
                        const isAssigneeQuery = isQueryForAssignee(query, row.assignee);
                        return (
                          <tr key={row.task} className="border-t border-divider">
                            <td className="px-4 py-3">
                              <span className="flex flex-wrap items-baseline gap-x-2">
                                <span data-testid="task-name"><Highlighted text={row.task} query={query} /></span>
                                {/* Assigned column is hidden below md; keep who owns the filing visible. */}
                                <span
                                  className="text-xs text-text-secondary md:hidden"
                                  data-testid="task-assignee-compact"
                                >
                                  <span className="sr-only">Assigned to </span>
                                  {/* The Assigned column, and its person shortcut, is hidden below md.
                                      Offer the same shortcut here so phones can narrow to one person. */}
                                  <button
                                    type="button"
                                    className={`rounded text-left underline-offset-2 hover:text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                      isAssigneeQuery ? "font-medium text-text-primary underline" : ""
                                    }`}
                                    aria-label={`Show filings assigned to ${row.assignee}`}
                                    aria-pressed={isAssigneeQuery}
                                    title={
                                      isAssigneeQuery
                                        ? `Showing ${row.assignee}'s filings — tap to show everyone`
                                        : `Show filings assigned to ${row.assignee}`
                                    }
                                    // A second tap on the active person goes back to everyone.
                                    onClick={() => setQuery(isAssigneeQuery ? "" : row.assignee)}
                                  >
                                    <Highlighted text={row.assignee} query={query} />
                                  </button>
                                </span>
                              </span>
                              {/* Due column is hidden below lg; keep the date and late/left hint visible here. */}
                              <span
                                className="mt-0.5 block text-xs text-text-tertiary lg:hidden"
                                data-testid="task-due-compact"
                              >
                                {/* Status column is hidden below sm; lead the line with the filing status there. */}
                                <span
                                  className={`mr-1.5 inline-flex items-center rounded px-1.5 py-px text-[10px] font-medium sm:hidden ${STATUS_BADGE_CLASS[row.status]}`}
                                  data-testid="task-status-compact"
                                >
                                  {row.status}
                                </span>
                                Due{" "}
                                <time
                                  dateTime={toIsoDate(row.due)}
                                  className={overdue ? "font-medium text-destructive" : undefined}
                                >
                                  {formatDueDate(row.due)}
                                </time>
                                {relative ? (
                                  <span className={overdue ? "font-medium text-destructive" : undefined}>
                                    {" · "}
                                    {relative}
                                  </span>
                                ) : null}
                              </span>
                            </td>
                            <td className="px-4 py-3 hidden sm:table-cell">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${STATUS_BADGE_CLASS[row.status]}`}>{row.status}</span>
                            </td>
                            <td className="px-4 py-3 text-text-secondary hidden md:table-cell">
                              {/* Click a name to see everything on that person's plate. */}
                              <button
                                type="button"
                                className={`rounded text-left underline-offset-2 hover:text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                  isAssigneeQuery ? "font-medium text-text-primary underline" : ""
                                }`}
                                aria-label={`Show filings assigned to ${row.assignee}`}
                                aria-pressed={isAssigneeQuery}
                                title={
                                  isAssigneeQuery
                                    ? `Showing ${row.assignee}'s filings — click to show everyone`
                                    : `Show filings assigned to ${row.assignee}`
                                }
                                // A second click on the active person goes back to everyone.
                                onClick={() => setQuery(isAssigneeQuery ? "" : row.assignee)}
                              >
                                <Highlighted text={row.assignee} query={query} />
                              </button>
                            </td>
                            <td className="px-4 py-3 text-text-tertiary hidden lg:table-cell">
                              <span className="inline-flex flex-col items-start gap-0.5">
                                <time
                                  dateTime={toIsoDate(row.due)}
                                  className={overdue ? "font-medium text-destructive" : undefined}
                                >
                                  {formatDueDate(row.due)}
                                </time>
                                {relative ? (
                                  <span
                                    className={
                                      overdue
                                        ? "text-[10px] font-medium uppercase tracking-wide text-destructive"
                                        : "text-[10px] font-medium uppercase tracking-wide text-text-tertiary"
                                    }
                                  >
                                    {relative}
                                  </span>
                                ) : null}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);
};

export default HeroSection;