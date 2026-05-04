import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LocationIQMap } from "@/components/map/LocationIQMap";
import { useFreightData } from "@/context/FreightDataContext";
import { NIGERIA_MAP_CENTER, NIGERIA_MAP_ZOOM } from "@/data/nigeria";
import { getLocationIqAccessToken } from "@/lib/map/locationiq";
import { riskScoreColor, riskLevelLabel } from "@/lib/freight/riskColor";

export default function RiskMap() {
  const liqToken = getLocationIqAccessToken();
  const { fleetPoints, routePolylines, userPosition } = useFreightData();

  const riskMarkers = fleetPoints.map((p) => ({
    id: p.id,
    lat: p.lat,
    lng: p.lng,
    label: `${p.label} · ${p.routeId} · ${p.riskScore}`,
    color: riskScoreColor(p.riskScore),
    radius: 6 + p.riskScore / 12,
  }));

  const byRoute = new Map<string, { max: number; count: number }>();
  for (const p of fleetPoints) {
    const cur = byRoute.get(p.routeId) ?? { max: 0, count: 0 };
    cur.max = Math.max(cur.max, p.riskScore);
    cur.count += 1;
    byRoute.set(p.routeId, cur);
  }
  const rankings = [...byRoute.entries()]
    .map(([route, v]) => ({
      route,
      score: v.max,
      level: riskLevelLabel(v.max),
      shipments: v.count,
    }))
    .sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Risk map</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Visualises CSV waypoints and driving paths; PWA position overlays when tracking is active.
        </p>
      </div>

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Live risk & routes</CardTitle>
        </CardHeader>
        <CardContent>
          <LocationIQMap
            accessToken={liqToken}
            center={NIGERIA_MAP_CENTER}
            zoom={NIGERIA_MAP_ZOOM}
            heightPx={300}
            markers={riskMarkers}
            polylines={routePolylines}
            userMarker={userPosition ? { lat: userPosition.lat, lng: userPosition.lng, label: "You (PWA)" } : null}
            scrollWheelZoom
            autoFit
          />
          <p className="mt-2 text-xs text-muted-foreground">
            No standalone mock heatmap — colours come from your <code className="text-xs">risk_score</code> column.
          </p>
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Route risk rankings</CardTitle>
        </CardHeader>
        <CardContent>
          {!rankings.length ? (
            <p className="text-sm text-muted-foreground">Upload a CSV (Data Ingestion) to populate risk by route_id.</p>
          ) : (
            <div className="space-y-3">
              {rankings.map((r) => (
                <div key={r.route} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                  <div
                    className={`h-10 w-10 rounded-lg flex items-center justify-center text-sm font-bold ${
                      r.score > 80 ? "bg-destructive/10 text-destructive" :
                      r.score > 60 ? "bg-warning/10 text-warning" :
                      "bg-success/10 text-success"
                    }`}
                  >
                    {r.score}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{r.route}</p>
                    <p className="text-xs text-muted-foreground">{r.shipments} waypoint(s)</p>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      r.level === "Critical" ? "bg-destructive/10 text-destructive" :
                      r.level === "High" ? "bg-warning/10 text-warning" :
                      r.level === "Medium" ? "bg-accent/10 text-accent" :
                      "bg-success/10 text-success"
                    }`}
                  >
                    {r.level}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
