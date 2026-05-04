import { TrendingUp, TrendingDown, Package, AlertTriangle, Clock, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LocationIQMap } from "@/components/map/LocationIQMap";
import { useFreightData } from "@/context/FreightDataContext";
import { NIGERIA_MAP_CENTER, NIGERIA_MAP_ZOOM } from "@/data/nigeria";
import { getLocationIqAccessToken } from "@/lib/map/locationiq";
import { riskScoreColor } from "@/lib/freight/riskColor";
import { BRAND_NAME } from "@/constants/brand";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function Dashboard() {
  const liqToken = getLocationIqAccessToken();
  const {
    fleetPoints,
    routePolylines,
    userPosition,
    alerts,
    predictionSeries,
    trackingActive,
  } = useFreightData();

  const fleetMarkers = fleetPoints.map((p) => ({
    id: p.id,
    lat: p.lat,
    lng: p.lng,
    label: `${p.label} · ${p.routeId} · risk ${p.riskScore}`,
    color: riskScoreColor(p.riskScore),
    radius: 6 + p.riskScore / 14,
  }));

  const routeRiskByCorridor = new Map<string, number>();
  for (const p of fleetPoints) {
    routeRiskByCorridor.set(p.routeId, Math.max(routeRiskByCorridor.get(p.routeId) ?? 0, p.riskScore));
  }
  const highRiskCorridorCount = [...routeRiskByCorridor.values()].filter((s) => s >= 65).length;
  const criticalAlerts = alerts.filter((a) => a.severity === "critical").length;

  const lastPred = predictionSeries[predictionSeries.length - 1];
  const avgDelayHours = lastPred ? lastPred.actual / 60 : 0;
  const predictedHours = lastPred ? lastPred.predicted / 60 : 0;

  const metrics = [
    {
      label: "Planned points (CSV)",
      value: fleetPoints.length ? String(fleetPoints.length) : "—",
      change: fleetPoints.length ? "live ingest" : "upload CSV",
      up: Boolean(fleetPoints.length),
      icon: Package,
    },
    {
      label: "High-risk corridors",
      value: fleetPoints.length ? String(highRiskCorridorCount) : "—",
      change: criticalAlerts ? `${criticalAlerts} critical alert(s)` : "from CSV risk_score",
      up: highRiskCorridorCount > 0,
      icon: AlertTriangle,
    },
    {
      label: "Est. delay (last tick)",
      value: lastPred ? `${avgDelayHours.toFixed(2)}h` : "—",
      change: lastPred ? `model ${predictedHours.toFixed(2)}h` : "start GPS / CSV",
      up: false,
      icon: Clock,
    },
    {
      label: "GPS (PWA)",
      value: trackingActive ? "Live" : "Off",
      change: userPosition ? "position OK" : "enable on Live Tracking",
      up: trackingActive,
      icon: CheckCircle,
    },
  ];

  const chartData = predictionSeries.map((p) => ({
    t: p.hour,
    delay: p.actual / 60,
    predicted: p.predicted / 60,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {BRAND_NAME} — live map, CSV routes, and 20s telemetry alerts
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <Card key={m.label} className="glass-card">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{m.label}</p>
                  <p className="text-2xl font-bold mt-1">{m.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    {m.label === "Est. delay (last tick)" && lastPred && avgDelayHours <= predictedHours ? (
                      <TrendingDown className="h-3 w-3 text-success" />
                    ) : m.up ? (
                      <TrendingUp className="h-3 w-3 text-accent" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-muted-foreground" />
                    )}
                    <span className="text-xs font-medium text-muted-foreground">{m.change}</span>
                  </div>
                </div>
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <m.icon className="h-5 w-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Live freight map</CardTitle>
          </CardHeader>
          <CardContent>
            <LocationIQMap
              accessToken={liqToken}
              center={NIGERIA_MAP_CENTER}
              zoom={NIGERIA_MAP_ZOOM}
              heightPx={280}
              markers={fleetMarkers}
              polylines={routePolylines}
              userMarker={userPosition ? { lat: userPosition.lat, lng: userPosition.lng, label: "You (PWA)" } : null}
              scrollWheelZoom={false}
              autoFit
            />
            <p className="mt-2 text-xs text-muted-foreground">
              Polylines from LocationIQ driving directions between CSV waypoints (same route_id, ordered). PWA
              position when tracking is on.
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Critical alerts</CardTitle>
            <p className="text-xs text-muted-foreground">Refreshed every 20s from GPS + CSV + LocationIQ reverse</p>
          </CardHeader>
          <CardContent className="space-y-3 max-h-[340px] overflow-y-auto">
            {alerts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Waiting for first telemetry tick…</p>
            ) : (
              alerts.map((a) => (
                <div key={a.id} className="flex gap-3 p-2.5 rounded-lg bg-muted/50">
                  <span
                    className={`mt-0.5 h-2 w-2 rounded-full shrink-0 ${
                      a.severity === "critical"
                        ? "bg-destructive animate-pulse"
                        : a.severity === "warning"
                          ? "bg-warning"
                          : "bg-success"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs leading-relaxed">{a.message}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{a.time}</p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Delay trend (live ticks)</CardTitle>
          <p className="text-xs text-muted-foreground">Each point is a 20s telemetry cycle (WAT labels)</p>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <p className="text-sm text-muted-foreground py-10 text-center">
              No prediction samples yet. Enable GPS or load CSV — the engine fills after each 20s tick.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
                <XAxis dataKey="t" tick={{ fontSize: 11 }} stroke="hsl(220, 10%, 46%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(220, 10%, 46%)" unit="h" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="delay"
                  stroke="hsl(222, 63%, 33%)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  name="Estimated delay"
                />
                <Line
                  type="monotone"
                  dataKey="predicted"
                  stroke="hsl(18, 100%, 60%)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ r: 3 }}
                  name="Smoothed forecast"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
