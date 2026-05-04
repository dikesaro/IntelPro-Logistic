import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import {
  BRAND_DESCRIPTION,
  BRAND_KEYWORDS,
  BRAND_NAME,
  BRAND_TAGLINE,
} from "@/constants/brand";

const DEFAULT_ORIGIN =
  typeof window !== "undefined" ? window.location.origin : "";

function siteOrigin(): string {
  const env = import.meta.env.VITE_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (env) return env;
  return DEFAULT_ORIGIN;
}

const ROUTES: Record<
  string,
  { title: string; description: string; noIndex?: boolean }
> = {
  "/": {
    title: `${BRAND_NAME} — ${BRAND_TAGLINE}`,
    description: BRAND_DESCRIPTION,
  },
  "/dashboard": {
    title: `Dashboard | ${BRAND_NAME}`,
    description: `Operations dashboard — live map, CSV routes, telemetry alerts, and delay trends for ${BRAND_NAME}.`,
  },
  "/whitepaper": {
    title: `Technical Whitepaper | ${BRAND_NAME}`,
    description: `Technical whitepaper on freight visibility, telemetry methodology, route-risk modeling, and operational outcomes.`,
  },
  "/data-ingestion": {
    title: `Data Ingestion | ${BRAND_NAME}`,
    description: `Upload and manage fleet CSV data for ${BRAND_NAME} route and risk analysis.`,
  },
  "/live-tracking": {
    title: `Live Tracking | ${BRAND_NAME}`,
    description: `Real-time GPS fleet tracking and PWA location for ${BRAND_NAME}.`,
  },
  "/signal-processing": {
    title: `Signal Processing | ${BRAND_NAME}`,
    description: `Telemetry and signal processing for Nigerian freight operations on ${BRAND_NAME}.`,
  },
  "/prediction-engine": {
    title: `Prediction Engine | ${BRAND_NAME}`,
    description: `Delay prediction and forecasting for ${BRAND_NAME} logistics intelligence.`,
  },
  "/risk-map": {
    title: `Risk Map | ${BRAND_NAME}`,
    description: `Corridor risk visualization and freight risk mapping with ${BRAND_NAME}.`,
  },
  "/optimization": {
    title: `Route Optimization | ${BRAND_NAME}`,
    description: `Route optimization tools for Nigerian freight on ${BRAND_NAME}.`,
  },
  "/simulation": {
    title: `Simulation | ${BRAND_NAME}`,
    description: `Logistics simulation scenarios for ${BRAND_NAME}.`,
  },
  "/reports": {
    title: `Reports | ${BRAND_NAME}`,
    description: `Operational and fleet reports for ${BRAND_NAME}.`,
  },
  "/settings": {
    title: `Settings | ${BRAND_NAME}`,
    description: `Account and integration settings for ${BRAND_NAME}.`,
  },
};

function matchRoute(pathname: string) {
  if (ROUTES[pathname]) return ROUTES[pathname];
  if (pathname !== "/" && !ROUTES[pathname]) {
    return {
      title: `Page not found | ${BRAND_NAME}`,
      description: "The page you requested could not be found.",
      noIndex: true,
    };
  }
  return ROUTES["/"];
}

export function RouteSeo() {
  const { pathname } = useLocation();
  const meta = matchRoute(pathname);
  const origin = siteOrigin();
  const canonical = origin ? `${origin}${pathname === "/" ? "" : pathname}` : undefined;
  const ogImage = origin ? `${origin}/og-image.svg` : "/og-image.svg";

  return (
    <Helmet prioritizeSeoTags htmlAttributes={{ lang: "en-NG" }}>
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <meta name="keywords" content={BRAND_KEYWORDS} />
      <meta name="application-name" content={BRAND_NAME} />
      {meta.noIndex ? <meta name="robots" content="noindex, follow" /> : null}
      {canonical ? <link rel="canonical" href={canonical} /> : null}

      <meta property="og:site_name" content={BRAND_NAME} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:type" content="website" />
      {canonical ? <meta property="og:url" content={canonical} /> : null}
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:alt" content={`${BRAND_NAME} — ${BRAND_TAGLINE}`} />
      <meta property="og:locale" content="en_NG" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
      <meta name="twitter:image" content={ogImage} />
    </Helmet>
  );
}
