# IntelPro Logistic

IntelPro Logistic is a freight visibility and route-risk monitoring web application focused on Nigerian logistics operations. It combines browser GPS tracking, CSV-based route ingestion, LocationIQ mapping/directions, and telemetry-driven risk signals into a single dashboard experience.

## What this app does

- Ingests planned fleet waypoints from CSV files (client-side parsing).
- Draws route geometry and markers on a map with LocationIQ + Leaflet.
- Tracks live device position via browser/PWA geolocation.
- Generates rolling telemetry alerts (speed, dwell/idle, proximity to risky points).
- Computes lightweight delay trends and route risk summaries for operations review.

## Core Features

### 1) Data Ingestion

- Upload CSV files directly in the browser.
- Validates and normalizes rows into app-wide `fleetPoints`.
- Reports parse warnings for malformed rows.
- Includes a downloadable sample file at `public/fleet-sample.csv`.

Supported/normalized column aliases:

- `lat` / `latitude` / `y`
- `lng` / `lon` / `long` / `longitude` / `x`
- `id` / `vehicle_id` / `asset_id` / `shipment_id`
- `label` / `name` / `description` / `location`
- `route_id` / `route` / `corridor`
- `order` / `seq` / `sequence` / `stop_order`
- `risk` / `risk_score` / `hazard`

### 2) Live Tracking (PWA + Browser GPS)

- Starts/stops `navigator.geolocation.watchPosition` for real-time location.
- Estimates speed from coordinate deltas (haversine) with smoothing.
- Shows current device marker alongside uploaded fleet waypoints.
- Provides geolocation error handling for denied permission, timeout, or unavailable position.

### 3) Route and Map Intelligence

- Uses LocationIQ Directions API to fetch realistic driving polylines from waypoint sequences.
- Falls back to straight-line waypoint paths when API routing fails.
- Reverse-geocodes current device location for operator-readable place context.

### 4) Risk and Telemetry Signals

- Runs periodic telemetry ticks every 20 seconds.
- Produces severity-based alerts (`critical`, `warning`, `info`), including:
  - High speed behavior
  - Extended idle/low movement
  - Proximity to high-risk planned waypoints
- Maintains density/risk summaries by route.
- Builds recent actual vs predicted delay time series for operational monitoring.

### 5) Operations Dashboard Modules

Routed app pages include:

- `/dashboard`
- `/data-ingestion`
- `/live-tracking`
- `/signal-processing`
- `/prediction-engine`
- `/risk-map`
- `/optimization`
- `/simulation`
- `/reports`
- `/settings`
- `/whitepaper` (technical whitepaper page)

## Tech Stack

- **Frontend:** React 18 + TypeScript + Vite
- **UI:** Tailwind CSS, shadcn/ui, Radix UI, Lucide icons
- **State/Data:** React Context, TanStack Query
- **Maps/Geo:** Leaflet, React Leaflet, LocationIQ APIs
- **Charts:** Recharts
- **CSV Parsing:** Papa Parse
- **Routing/SEO:** React Router, react-helmet-async
- **Testing:** Vitest + Testing Library

## Getting Started

### Prerequisites

- Node.js 18+ recommended
- npm (project includes `package-lock.json`)

### Installation

```bash
npm install
```

### Run in development

```bash
npm run dev
```

Default dev server:

- `http://localhost:8080`

### Build and preview production

```bash
npm run build
npm run preview
```

## Environment Variables

Copy `.env.example` to `.env` and set values as needed:

```bash
cp .env.example .env
```

- `VITE_LOCATIONIQ_ACCESS_TOKEN`  
  LocationIQ public token used for tiles, reverse geocode, and driving directions.

- `VITE_PUBLIC_SITE_URL`  
  Canonical site URL (no trailing slash) used for SEO/meta URL generation.  
  Defaults to `https://www.intelprologistic.com` if omitted.

## Demo Authentication

Protected routes are guarded by a simple demo auth context.

- **Username:** `fleet`
- **Password:** `manager`

Session auth is stored in `sessionStorage` for demo use.

## CSV Quick Reference

Minimum required fields per row:

- Latitude
- Longitude

Example schema:

```csv
id,label,lat,lng,route_id,order,risk_score
L1,Apapa gate,6.448,3.360,lagos-abuja,1,82
```

Notes:

- Invalid/missing coordinates are skipped and reported as parse warnings.
- `risk_score` is clamped to `0-100`.
- `order` determines route point sequence when building polylines.

## Scripts

```bash
npm run dev         # start Vite dev server
npm run build       # production build
npm run build:dev   # development-mode build
npm run preview     # preview production build locally
npm run lint        # run ESLint
npm run test        # run Vitest once
npm run test:watch  # run Vitest in watch mode
```

## PWA, SEO, and Branding

- Service worker registration occurs in production (`src/main.tsx`) via `/sw.js`.
- PWA manifest is located at `public/manifest.webmanifest`.
- SEO route metadata is handled by `src/seo/RouteSeo.tsx`.
- Static SEO assets include:
  - `public/robots.txt`
  - `public/sitemap.xml`
  - `public/og-image.svg`
- Product branding/icon assets:
  - `public/favicon.svg`
  - `public/favicon.ico`

## Project Structure (high level)

- `src/pages` - route-level screens
- `src/context` - auth and freight state providers
- `src/lib/csv` - CSV parsing and normalization
- `src/lib/locationiq` - reverse geocode and directions API calls
- `src/components` - reusable UI/map components
- `public` - static assets, PWA files, SEO files, sample data

## Known Constraints

- This is a client-side demo architecture; no backend persistence is included.
- Demo auth is not suitable for production security requirements.
- Geolocation and service worker behavior require HTTPS in production.
- LocationIQ usage depends on token validity, quota, and allowed referrers.

## License

No license file is currently defined in this repository. Add a `LICENSE` file if you plan to distribute or open-source this project.
