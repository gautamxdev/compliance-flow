import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { scrollToId } from "@/lib/scrollToId";

const DEFAULT_TITLE = "FirmOps — Structured Workspace for CA Firms";

const TITLES: Record<string, string> = {
  "/": DEFAULT_TITLE,
  "/privacy": "Privacy Policy · FirmOps",
  "/terms": "Terms of Use · FirmOps",
};

/** Matches the description in index.html, which the landing page ships with. */
const DEFAULT_DESCRIPTION =
  "A structured workspace for CA firms to run compliance work without chaos. Clients, financial years, filings, and documents — all connected logically.";

const DESCRIPTIONS: Record<string, string> = {
  "/": DEFAULT_DESCRIPTION,
  "/privacy":
    "How FirmOps handles the details CA firms share for demos and the waitlist, and how to ask for them to be deleted.",
  "/terms":
    "The terms for using the FirmOps marketing site and early-access demos for CA firms in India.",
};

function normalizePath(pathname: string): string {
  return pathname.toLowerCase().replace(/\/+$/, "") || "/";
}

/**
 * Title for a pathname. The router matches routes case-insensitively and
 * ignores a trailing slash, so "/Privacy" and "/terms/" render real pages and
 * must not get the "Page not found" title.
 */
function titleForPath(pathname: string): string {
  return TITLES[normalizePath(pathname)] ?? "Page not found · FirmOps";
}

/**
 * Meta description for a pathname, so a shared or indexed legal page is not
 * summarised with the landing page's pitch. Unknown paths keep the default
 * (the 404 screen is marked noindex anyway).
 */
function descriptionForPath(pathname: string): string {
  return DESCRIPTIONS[normalizePath(pathname)] ?? DEFAULT_DESCRIPTION;
}

/** Matches the canonical link in index.html. */
const CANONICAL_ORIGIN = "https://compliancework.in";

/**
 * Canonical URL for a pathname. index.html points every route at the home
 * page, which tells search engines /privacy and /terms are duplicates of it.
 * Known pages get their own lowercase, slash-free URL; unknown paths keep the
 * home page (the 404 screen is noindex).
 */
function canonicalForPath(pathname: string): string {
  const normalized = normalizePath(pathname);
  if (normalized === "/" || !(normalized in TITLES)) return CANONICAL_ORIGIN;
  return `${CANONICAL_ORIGIN}${normalized}`;
}

function setCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function setMetaDescription(content: string) {
  let meta = document.head.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "description";
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", content);
}

/**
 * Section id a URL hash points at. Shared links arrive percent-encoded
 * ("#who%2Dits%2Dfor") or re-cased by hand ("#FAQ"), so decode the hash and,
 * when no element has that exact id, fall back to its lowercase form (every
 * landing section id is lowercase).
 */
function sectionIdFromHash(hash: string): string {
  const raw = hash.replace(/^#/, "");
  let id = raw;
  try {
    id = decodeURIComponent(raw);
  } catch {
    // Malformed escape: use the hash as typed.
  }
  if (!id || document.getElementById(id)) return id;
  return id.toLowerCase();
}

/** Keep the tab title and scroll position in sync with the active route. */
export function RouteEffects() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    document.title = titleForPath(pathname);
    setMetaDescription(descriptionForPath(pathname));
    setCanonical(canonicalForPath(pathname));

    if (pathname === "/" && hash.replace(/^#/, "")) {
      // Defer until the landing sections are in the DOM.
      window.requestAnimationFrame(() => scrollToId(sectionIdFromHash(hash)));
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, hash]);

  return null;
}

export {
  CANONICAL_ORIGIN,
  canonicalForPath,
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  DESCRIPTIONS,
  TITLES,
  descriptionForPath,
  sectionIdFromHash,
  titleForPath,
};
