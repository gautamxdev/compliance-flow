import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ArrowRight, Menu } from "lucide-react";
import { prefersReducedMotion, scrollToId } from "@/lib/scrollToId";
import { useActiveSection } from "@/hooks/useActiveSection";
import { onMediaQueryChange } from "@/lib/mediaQuery";
import { cn } from "@/lib/utils";
import { isPlainLeftClick } from "@/lib/clicks";

const NAV_LINKS = [
  { id: "problem", label: "The Problem" },
  { id: "who-its-for", label: "Who It's For" },
  { id: "faq", label: "FAQ" },
  { id: "core-idea", label: "See how it works" },
] as const;

/**
 * Matches Tailwind's `lg` breakpoint, where the menu button is hidden. The
 * desktop nav appears at `md`, but "See how it works" only joins the header at
 * `lg`, so the menu stays available in between to keep every section reachable.
 */
const MENU_HIDDEN_QUERY = "(min-width: 1024px)";

const DESKTOP_LINK_IDS = ["problem", "who-its-for", "faq"] as const;
const SAMPLE_DASHBOARD_ID = "sample-dashboard";
// The sample dashboard sits in the hero, above every other section, so it goes
// first: useActiveSection picks the first visible id in this order.
const TRACKED_SECTION_IDS = [SAMPLE_DASHBOARD_ID, ...NAV_LINKS.map((item) => item.id)];

const desktopLinkClass = (active: boolean) =>
  cn(
    "text-sm transition-colors",
    active ? "text-text-primary font-medium" : "text-text-secondary hover:text-text-primary",
  );

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeSection = useActiveSection(TRACKED_SECTION_IDS);
  const { pathname, hash } = useLocation();
  const dashboardActive = activeSection === SAMPLE_DASHBOARD_ID;

  // The menu trigger is lg:hidden, so a sheet left open while the window grows
  // to desktop width would cover the page with no visible way to close it.
  useEffect(() => {
    if (!mobileOpen) return;
    const mql = window.matchMedia(MENU_HIDDEN_QUERY);
    if (mql.matches) {
      setMobileOpen(false);
      return;
    }
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileOpen(false);
    };
    return onMediaQueryChange(mql, onChange);
  }, [mobileOpen]);

  const goHome = () => {
    setMobileOpen(false);
    // Already on the landing page without a hash: the route doesn't change, so
    // RouteEffects won't reset the scroll. Take the visitor back to the top.
    if (pathname === "/" && !hash) {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    }
  };

  const goTo = (id: string) => {
    setMobileOpen(false);
    // Let the sheet start closing before scrolling so focus isn't trapped mid-motion
    window.requestAnimationFrame(() => scrollToId(id));
  };

  return (
    <header id="site-header" tabIndex={-1} className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-sm border-b border-divider outline-none">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center" onClick={goHome}>
          <img src="/logo/firmops.svg" alt="" className="h-12 w-14" />
          <span className="font-semibold text-xl text-text-primary">FirmOps</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
          {NAV_LINKS.filter((item) =>
            (DESKTOP_LINK_IDS as readonly string[]).includes(item.id),
          ).map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active ? "location" : undefined}
                className={desktopLinkClass(active)}
                onClick={(e) => {
                  if (!isPlainLeftClick(e)) return;
                  e.preventDefault();
                  scrollToId(item.id);
                }}
              >
                {item.label}
              </a>
            );
          })}
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-current={dashboardActive ? "location" : undefined}
            className={cn(
              `
              relative h-9 px-4 text-sm gap-2 group
              border-transparent bg-background rounded-lg
              before:absolute before:inset-0 before:rounded-lg before:p-[1px]
              before:bg-[linear-gradient(120deg,rgba(99,102,241,0.9),rgba(59,130,246,0.9),rgba(99,102,241,0.9))]
              before:opacity-70 before:content-['']
              after:absolute after:inset-[1px] after:rounded-[8px] after:bg-background after:content-['']
              hover:before:opacity-100 hover:shadow-[0_0_18px_rgba(99,102,241,0.45)]
              transition-all duration-300
            `,
              dashboardActive && "before:opacity-100",
            )}
            onClick={() => scrollToId(SAMPLE_DASHBOARD_ID)}
          >
            <span className="relative z-10 flex items-center gap-2">
              View sample dashboard
              <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" aria-hidden="true" />
            </span>
          </Button>
        </nav>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-current={activeSection === "core-idea" ? "location" : undefined}
            className={cn(
              "hidden lg:flex hover:text-text-primary",
              activeSection === "core-idea" ? "text-text-primary" : "text-text-secondary",
            )}
            onClick={() => scrollToId("core-idea")}
          >
            See how it works
          </Button>
          <Button
            type="button"
            size="sm"
            className="relative h-9 overflow-hidden group px-6 hidden sm:inline-flex"
            onClick={() => scrollToId("cta")}
          >
            <span className="relative z-10">Request early access</span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 -left-[100%] w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-25deg] animate-[shimmer-sweep_6s_infinite] group-hover:animate-none motion-reduce:hidden"
            />
          </Button>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="lg:hidden h-9 w-9 text-text-primary"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(100%,20rem)] p-0">
              <SheetHeader className="border-b border-divider px-6 py-4 text-left">
                <SheetTitle className="text-text-primary">Menu</SheetTitle>
                <SheetDescription className="text-text-secondary">
                  Jump to a section of the FirmOps landing page.
                </SheetDescription>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4 py-4" aria-label="Mobile">
                {NAV_LINKS.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={active ? "location" : undefined}
                      className={cn(
                        "rounded-lg px-3 py-3 text-left text-sm transition-colors hover:bg-muted hover:text-text-primary",
                        active ? "bg-muted font-medium text-text-primary" : "text-text-secondary",
                      )}
                      onClick={() => goTo(item.id)}
                    >
                      {item.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  aria-current={dashboardActive ? "location" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-3 text-left text-sm transition-colors hover:bg-muted hover:text-text-primary",
                    dashboardActive ? "bg-muted font-medium text-text-primary" : "text-text-secondary",
                  )}
                  onClick={() => goTo(SAMPLE_DASHBOARD_ID)}
                >
                  View sample dashboard
                </button>
                <div className="mt-4 px-1">
                  <Button
                    type="button"
                    className="w-full"
                    onClick={() => goTo("cta")}
                  >
                    Request early access
                  </Button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
