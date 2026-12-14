"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// PediMath Web stream. The ID is public (it ships in the page), so it lives here;
// NEXT_PUBLIC_GA_MEASUREMENT_ID overrides it. Only production builds report.
const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ??
  (process.env.NODE_ENV === "production" ? "G-J3CDNDN4W9" : undefined);

// Result pages carry patient measurements in the URL, so they are never tracked.
const IGNORED_PAGES = new Set([
  "/en/calculators/target-height-calculator/results",
  "/es/calculators/target-height-calculator/results",
  "/en/calculators/corrected-age-calculator/results",
  "/es/calculators/corrected-age-calculator/results",
]);

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

// Drops the query string and hash from a same-site URL; keeps external referrers as origin only.
function stripUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.origin === window.location.origin
      ? parsed.origin + parsed.pathname
      : parsed.origin + "/";
  } catch {
    return "";
  }
}

// Sets up the gtag command queue; gtag.js processes it once it loads.
function ensureGtag(measurementId: string) {
  if (typeof window.gtag === "function") return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js expects the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", measurementId, { send_page_view: false });
}

export default function GoogleAnalytics() {
  const pathname = usePathname();
  const previousPath = useRef<string | null>(null);

  useEffect(() => {
    // The same path twice in a row is a re-run of this effect, not a navigation.
    if (!GA_MEASUREMENT_ID || !pathname || pathname === previousPath.current) return;
    ensureGtag(GA_MEASUREMENT_ID);

    // Report the path only, for this and every later event (scrolls, outbound
    // clicks): query strings can contain entered patient data.
    window.gtag("set", {
      page_location: window.location.origin + pathname,
      page_path: pathname,
      page_referrer: previousPath.current
        ? window.location.origin + previousPath.current
        : stripUrl(document.referrer),
    });
    previousPath.current = pathname;

    if (IGNORED_PAGES.has(pathname)) return;
    window.gtag("event", "page_view");
  }, [pathname]);

  if (!GA_MEASUREMENT_ID) return null;

  return (
    <Script
      src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
      strategy="afterInteractive"
    />
  );
}
