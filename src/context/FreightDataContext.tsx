import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { parseFleetCsv, type FleetPoint } from "@/lib/csv/parseFleetCsv";
import { fetchDrivingPolyline, reverseGeocode } from "@/lib/locationiq/geocode";
import { getLocationIqAccessToken } from "@/lib/map/locationiq";
import { haversineMeters, kmhFromDeltaMeters } from "@/lib/geo/haversine";

export type AlertSeverity = "critical" | "warning" | "info";

export type FreightAlert = {
  id: string;
  severity: AlertSeverity;
  message: string;
  time: string;
  createdAt: number;
};

export type RoutePolyline = {
  id: string;
  positions: [number, number][];
  color: string;
};

export type UserPosition = {
  lat: number;
  lng: number;
  accuracy: number | null;
  timestamp: number;
};

export type DensityRow = { route: string; density: number };

export type HighRiskRow = {
  route: string;
  risk: number;
  delay: string;
  factor: string;
};

type FreightDataContextValue = {
  fleetPoints: FleetPoint[];
  routePolylines: RoutePolyline[];
  csvFileName: string | null;
  csvParseErrors: string[];
  loadCsvText: (text: string, fileName?: string) => void;
  clearAll: () => void;
  userPosition: UserPosition | null;
  userSpeedKmh: number;
  geoError: string | null;
  dismissGeoMessage: () => void;
  trackingActive: boolean;
  startLiveTracking: () => void;
  stopLiveTracking: () => void;
  alerts: FreightAlert[];
  signalPlace: string | null;
  signalLiqError: string | null;
  densityByRoute: DensityRow[];
  anomalies: { type: string; location: string; confidence: string; time: string }[];
  predictionSeries: { hour: string; actual: number; predicted: number }[];
  highRiskRows: HighRiskRow[];
  lastTickAt: number | null;
};

const FreightDataContext = createContext<FreightDataContextValue | null>(null);

const ALERT_INTERVAL_MS = 20_000;
const SPEED_SMOOTH = 0.35;

function hueForRoute(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h + id.charCodeAt(i) * 17) % 360;
  return h;
}

function estimateDelayMinutes(speedKmh: number, idleMs: number): number {
  if (idleMs > 5 * 60 * 1000) return Math.min(120, 25 + idleMs / 60000);
  const gap = Math.max(0, 72 - speedKmh);
  return Math.min(120, 8 + gap * 0.45);
}

function formatRelativeTime(ts: number): string {
  const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

export function FreightDataProvider({ children }: { children: ReactNode }) {
  const [fleetPoints, setFleetPoints] = useState<FleetPoint[]>([]);
  const [routePolylines, setRoutePolylines] = useState<RoutePolyline[]>([]);
  const [csvFileName, setCsvFileName] = useState<string | null>(null);
  const [csvParseErrors, setCsvParseErrors] = useState<string[]>([]);
  const [userPosition, setUserPosition] = useState<UserPosition | null>(null);
  const [userSpeedKmh, setUserSpeedKmh] = useState(0);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [trackingActive, setTrackingActive] = useState(false);
  const [alerts, setAlerts] = useState<FreightAlert[]>([]);
  const [signalPlace, setSignalPlace] = useState<string | null>(null);
  const [signalLiqError, setSignalLiqError] = useState<string | null>(null);
  const [densityByRoute, setDensityByRoute] = useState<DensityRow[]>([]);
  const [predictionSeries, setPredictionSeries] = useState<{ hour: string; actual: number; predicted: number }[]>(
    [],
  );
  const [lastTickAt, setLastTickAt] = useState<number | null>(null);

  const prevGeoRef = useRef<{ lat: number; lng: number; t: number } | null>(null);
  const anchorRef = useRef<{ lat: number; lng: number; t: number } | null>(null);
  const smoothedSpeedRef = useRef(0);
  const watchIdRef = useRef<number | null>(null);

  const clearWatchRef = useCallback(() => {
    if (watchIdRef.current != null && typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    watchIdRef.current = null;
  }, []);

  /** Reset derived GPS samples (position/speed/anchors). Does not touch trackingActive or geoError. */
  const resetGpsSamples = useCallback(() => {
    prevGeoRef.current = null;
    anchorRef.current = null;
    smoothedSpeedRef.current = 0;
    setUserSpeedKmh(0);
    setUserPosition(null);
  }, []);

  const loadCsvText = useCallback((text: string, fileName?: string) => {
    const { points, errors } = parseFleetCsv(text);
    setFleetPoints(points);
    setCsvParseErrors(errors);
    setCsvFileName(fileName ?? "upload.csv");
    setRoutePolylines([]);
  }, []);

  const clearAll = useCallback(() => {
    setFleetPoints([]);
    setRoutePolylines([]);
    setCsvFileName(null);
    setCsvParseErrors([]);
    setAlerts([]);
    setDensityByRoute([]);
    setPredictionSeries([]);
    setSignalPlace(null);
    setSignalLiqError(null);
  }, []);

  const dismissGeoMessage = useCallback(() => {
    setGeoError(null);
  }, []);

  const stopLiveTracking = useCallback(() => {
    clearWatchRef();
    resetGpsSamples();
    setTrackingActive(false);
    setGeoError(null);
  }, [clearWatchRef, resetGpsSamples]);

  const startLiveTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported in this browser.");
      return;
    }
    setGeoError(null);
    resetGpsSamples();
    setTrackingActive(true);
    clearWatchRef();
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setGeoError(null);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const timestamp = pos.timestamp ? pos.timestamp : Date.now();
        const accuracy = pos.coords.accuracy ?? null;
        setUserPosition({ lat, lng, accuracy, timestamp });

        const prev = prevGeoRef.current;
        if (prev) {
          const d = haversineMeters({ lat: prev.lat, lng: prev.lng }, { lat, lng });
          const dt = timestamp - prev.t;
          const inst = kmhFromDeltaMeters(d, dt);
          const next = smoothedSpeedRef.current * (1 - SPEED_SMOOTH) + inst * SPEED_SMOOTH;
          smoothedSpeedRef.current = Number.isFinite(next) ? next : 0;
          setUserSpeedKmh(Math.round(smoothedSpeedRef.current * 10) / 10);
        }
        prevGeoRef.current = { lat, lng, t: timestamp };

        const anchor = anchorRef.current;
        if (!anchor) anchorRef.current = { lat, lng, t: timestamp };
        else if (haversineMeters({ lat: anchor.lat, lng: anchor.lng }, { lat, lng }) > 80) {
          anchorRef.current = { lat, lng, t: timestamp };
        }
      },
      (err: GeolocationPositionError) => {
        clearWatchRef();
        resetGpsSamples();
        setTrackingActive(false);
        // 1 = PERMISSION_DENIED, 2 = POSITION_UNAVAILABLE, 3 = TIMEOUT
        if (err.code === 1) {
          setGeoError(
            "Location access was denied. Allow location for this site in your browser (lock icon in the address bar), then tap Start GPS again.",
          );
        } else if (err.code === 2) {
          setGeoError("Position unavailable. Check device location services and try again.");
        } else if (err.code === 3) {
          setGeoError("Location request timed out. Try again or move to open sky.");
        } else {
          setGeoError(err.message || "Could not read GPS.");
        }
      },
      { enableHighAccuracy: true, maximumAge: 10_000, timeout: 25_000 },
    );
  }, [clearWatchRef, resetGpsSamples]);

  useEffect(() => {
    if (!fleetPoints.length) {
      setRoutePolylines([]);
      return;
    }
    let cancelled = false;
    (async () => {
      const groups = new Map<string, FleetPoint[]>();
      for (const p of fleetPoints) {
        const list = groups.get(p.routeId) ?? [];
        list.push(p);
        groups.set(p.routeId, list);
      }
      const next: RoutePolyline[] = [];
      for (const [routeId, pts] of groups) {
        const sorted = [...pts].sort((a, b) => a.order - b.order);
        if (sorted.length < 2) continue;
        const coords = sorted.map((p) => ({ lat: p.lat, lng: p.lng }));
        try {
          const line = await fetchDrivingPolyline(coords);
          if (cancelled) return;
          if (line.length) {
            next.push({
              id: routeId,
              positions: line,
              color: `hsl(${hueForRoute(routeId)}, 70%, 42%)`,
            });
          } else {
            next.push({
              id: routeId,
              positions: coords.map((c) => [c.lat, c.lng] as [number, number]),
              color: `hsl(${hueForRoute(routeId)}, 70%, 42%)`,
            });
          }
        } catch {
          if (cancelled) return;
          next.push({
            id: routeId,
            positions: coords.map((c) => [c.lat, c.lng] as [number, number]),
            color: `hsl(${hueForRoute(routeId)}, 70%, 42%)`,
          });
        }
      }
      if (!cancelled) setRoutePolylines(next);
    })();
    return () => {
      cancelled = true;
    };
  }, [fleetPoints]);

  const highRiskRows = useMemo((): HighRiskRow[] => {
    const map = new Map<string, { maxRisk: number; count: number }>();
    for (const p of fleetPoints) {
      const cur = map.get(p.routeId) ?? { maxRisk: 0, count: 0 };
      cur.maxRisk = Math.max(cur.maxRisk, p.riskScore);
      cur.count += 1;
      map.set(p.routeId, cur);
    }
    return [...map.entries()]
      .map(([route, v]) => ({
        route,
        risk: v.maxRisk / 100,
        delay: `${(1 + v.maxRisk / 40).toFixed(1)}h`,
        factor: `${v.count} planned point(s) · max risk ${v.maxRisk}`,
      }))
      .sort((a, b) => b.risk - a.risk);
  }, [fleetPoints]);

  const runTelemetryTick = useCallback(async () => {
    const now = Date.now();
    const token = getLocationIqAccessToken();
    let place = "";
    setSignalLiqError(null);
    if (token && userPosition) {
      try {
        const rev = await reverseGeocode(userPosition.lat, userPosition.lng);
        place = rev?.displayName ?? "";
        setSignalPlace(place);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        setSignalLiqError(msg);
        setSignalPlace(null);
      }
    } else {
      setSignalPlace(null);
    }

    const speedKmh = smoothedSpeedRef.current;
    const anchor = anchorRef.current;
    const idleMs = anchor ? now - anchor.t : 0;

    const rows: DensityRow[] = [];
    const byRoute = new Map<string, number>();
    for (const p of fleetPoints) {
      const base = Math.min(100, p.riskScore + (userPosition ? 5 : 0));
      byRoute.set(p.routeId, Math.max(byRoute.get(p.routeId) ?? 0, base));
    }
    if (userPosition) {
      for (const p of fleetPoints) {
        const d = haversineMeters(userPosition, p);
        if (d < 2500) {
          const bump = Math.min(100, (byRoute.get(p.routeId) ?? 0) + 18);
          byRoute.set(p.routeId, bump);
        }
      }
    }
    for (const [route, density] of byRoute) rows.push({ route, density: Math.round(density) });
    rows.sort((a, b) => b.density - a.density);
    setDensityByRoute(rows);

    const wat = new Date(now).toLocaleTimeString("en-NG", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: "Africa/Lagos",
    });
    const nextAlerts: FreightAlert[] = [];
    const push = (a: Omit<FreightAlert, "createdAt"> & { createdAt?: number }) => {
      nextAlerts.push({
        ...a,
        createdAt: a.createdAt ?? now,
      });
    };
    push({
      id: `tick-${now}`,
      severity: "info",
      message: `Telemetry tick · ${wat} WAT`,
      time: "just now",
    });
    if (!userPosition && fleetPoints.length === 0) {
      push({
        id: "no-source",
        severity: "info",
        message: "No live source yet — upload a fleet CSV (Data Ingestion) or start GPS (Live Tracking).",
        time: "just now",
      });
    }
    if (place) {
      push({
        id: "reverse",
        severity: "info",
        message: `LocationIQ reverse: ${place.slice(0, 180)}${place.length > 180 ? "…" : ""}`,
        time: "just now",
      });
    }
    if (speedKmh > 110) {
      push({
        id: "speed",
        severity: "warning",
        message: `High ground speed (${Math.round(speedKmh)} km/h) — verify safety and road conditions.`,
        time: "just now",
      });
    }
    if (idleMs > 8 * 60 * 1000 && speedKmh < 3) {
      push({
        id: "idle",
        severity: "warning",
        message: `Extended low movement near same area (~${Math.round(idleMs / 60000)} min) — check detention / queue.`,
        time: "just now",
      });
    }
    if (userPosition) {
      for (const p of fleetPoints) {
        if (p.riskScore >= 78 && haversineMeters(userPosition, p) < 3500) {
          push({
            id: `risk-${p.id}`,
            severity: "critical",
            message: `Near high-risk plan point “${p.label}” (score ${p.riskScore}) within ~3.5 km.`,
            time: "just now",
          });
        }
      }
    }
    setAlerts(nextAlerts.slice(0, 12));
    setLastTickAt(now);

    const actual = estimateDelayMinutes(speedKmh, idleMs);
    setPredictionSeries((prev) => {
      const hour = wat;
      const predicted =
        prev.length > 0 ? prev[prev.length - 1].predicted * 0.88 + actual * 0.12 : actual;
      return [...prev, { hour, actual, predicted: Math.round(predicted * 10) / 10 }].slice(-60);
    });
  }, [fleetPoints, userPosition]);

  useEffect(() => {
    const id = window.setInterval(() => {
      void runTelemetryTick();
    }, ALERT_INTERVAL_MS);
    void runTelemetryTick();
    return () => window.clearInterval(id);
  }, [runTelemetryTick]);

  useEffect(() => () => stopLiveTracking(), [stopLiveTracking]);

  const anomalies = useMemo(() => {
    return alerts
      .filter((a) => a.severity !== "info")
      .map((a) => ({
        type: a.severity === "critical" ? "Critical signal" : "Warning signal",
        location: a.message.slice(0, 120),
        confidence: a.severity === "critical" ? "92%" : "78%",
        time: formatRelativeTime(a.createdAt),
      }))
      .slice(0, 8);
  }, [alerts]);

  const value = useMemo(
    (): FreightDataContextValue => ({
      fleetPoints,
      routePolylines,
      csvFileName,
      csvParseErrors,
      loadCsvText,
      clearAll,
      userPosition,
      userSpeedKmh,
      geoError,
      dismissGeoMessage,
      trackingActive,
      startLiveTracking,
      stopLiveTracking,
      alerts,
      signalPlace,
      signalLiqError,
      densityByRoute,
      anomalies,
      predictionSeries,
      highRiskRows,
      lastTickAt,
    }),
    [
      fleetPoints,
      routePolylines,
      csvFileName,
      csvParseErrors,
      loadCsvText,
      clearAll,
      userPosition,
      userSpeedKmh,
      geoError,
      dismissGeoMessage,
      trackingActive,
      startLiveTracking,
      stopLiveTracking,
      alerts,
      signalPlace,
      signalLiqError,
      densityByRoute,
      anomalies,
      predictionSeries,
      highRiskRows,
      lastTickAt,
    ],
  );

  return <FreightDataContext.Provider value={value}>{children}</FreightDataContext.Provider>;
}

export function useFreightData(): FreightDataContextValue {
  const ctx = useContext(FreightDataContext);
  if (!ctx) throw new Error("useFreightData must be used within FreightDataProvider");
  return ctx;
}
