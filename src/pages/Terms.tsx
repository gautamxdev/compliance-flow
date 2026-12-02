import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { CONTACT_EMAIL, mailtoLink } from "@/lib/contact";
import { LEGAL_LAST_UPDATED, formatLegalDate, legalIsoDate } from "@/lib/legal";

const Terms = () => {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Arriving from a client-side link does not announce a new page, so focus
  // the heading: screen readers read the page name and Tab starts from here.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-divider">
        <div className="container mx-auto flex h-16 items-center px-6">
          <Link to="/" className="flex items-center gap-1">
            <img src="/logo/firmops.svg" alt="" className="h-10 w-12" />
            <span className="text-xl font-semibold text-text-primary">FirmOps</span>
          </Link>
        </div>
      </header>

      <main className="container mx-auto max-w-2xl px-6 py-16">
        <p className="mb-2 text-sm text-text-tertiary">Legal</p>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="mb-6 text-3xl font-semibold tracking-tight text-text-primary focus:outline-none"
        >
          Terms of Use
        </h1>
        <p className="mb-4 text-sm text-text-secondary">
          Last updated:{" "}
          <time dateTime={legalIsoDate(LEGAL_LAST_UPDATED)} data-testid="legal-last-updated">
            {formatLegalDate(LEGAL_LAST_UPDATED)}
          </time>
        </p>
        <div className="space-y-4 text-base leading-relaxed text-text-secondary">
          <p>
            These terms cover the FirmOps marketing site and early-access demo
            requests. The site is informational; requesting a demo does not
            create a paid subscription.
          </p>
          <p>
            You agree to provide accurate contact details when requesting early
            access, and not to misuse the site (scraping, attempting to break
            security, or sending abusive messages).
          </p>
          <p>
            FirmOps is offered as-is during the early-access period. We may
            change features, availability, or these terms as the product
            matures. Questions:{" "}
            <a
              href={mailtoLink()}
              className="text-text-primary underline underline-offset-2 hover:opacity-80"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>
        <nav
          aria-label="Legal"
          className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm"
        >
          <Link
            to="/"
            className="font-medium text-text-primary underline underline-offset-2 hover:opacity-80"
          >
            Back to home
          </Link>
          {/* Visitors reading one legal page usually want the other next. */}
          <Link
            to="/privacy"
            className="text-text-secondary underline underline-offset-2 hover:text-text-primary"
          >
            Read the Privacy Policy
          </Link>
        </nav>
      </main>
    </div>
  );
};

export default Terms;
