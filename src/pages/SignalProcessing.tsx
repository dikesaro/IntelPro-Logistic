import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LocationIQMap } from "@/components/map/LocationIQMap";
import { useFreightData } from "@/context/FreightDataContext";
import { NIGERIA_MAP_CENTER, NIGERIA_MAP_ZOOM } from "@/data/nigeria";
import { getLocationIqAccessToken } from "@/lib/map/locationiq";
import { congestionColor, riskScoreColor } from "@/lib/freight/riskColor";
import { AlertTriangle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function SignalProcessing() {
  const liqToken = getLocationIqAccessToken();
  const {
    fleetPoints,
    routePolylines,
    userPosition,
    densityByRoute,
    anomalies,
    signalPlace,
    signalLiqError,
    lastTickAt,
  } = useFreightData();

  const markers = fleetPoints.map((p) => ({
    id: p.id,
    lat: p.lat,
    lng: p.lng,
    label: `${p.label} · risk ${p.riskScore}`,
    color: riskScoreColor(p.riskScore),
    radius: 6 + p.riskScore / 14,
  }));

  const congestionMarkers = densityByRoute.map((d) => {
    const pts = fleetPoints.filter((p) => p.routeId === d.route);
    const lat = pts.length ? pts.reduce((s, p) => s + p.lat, 0) / pts.length : NIGERIA_MAP_CENTER[0];
    const lng = pts.length ? pts.reduce((s, p) => s + p.lng, 0) / pts.length : NIGERIA_MAP_CENTER[1];
    return {
      id: `den-${d.route}`,
      lat,
      lng,
      label: `${d.route} · density ${d.density}`,
      color: congestionColor(d.density),
      radius: 8 + d.density / 12,
    };
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Signal processing</h1>
        <p className="text-sm text-muted-foreground mt-1">
          LocationIQ reverse + driving polylines, refreshed on the same 20s cadence as alerts. Density blends CSV risk
          with proximity to your PWA position.
        </p>
      </div>

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Live corridor map</CardTitle>
          {lastTickAt ? (
            <p className="text-xs text-muted-foreground">
              Last LocationIQ sync: {new Date(lastTickAt).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })} WAT
            </p>
          ) : null}
        </CardHeader>
        <CardContent>
          <LocationIQMap
            accessToken={liqToken}
            center={NIGERIA_MAP_CENTER}
            zoom={NIGERIA_MAP_ZOOM}
            heightPx={260}
            markers={[...markers, ...congestionMarkers]}
            polylines={routePolylines}
            userMarker={userPosition ? { lat: userPosition.lat, lng: userPosition.lng, label: "You (PWA)" } : null}
            scrollWheelZoom
            autoFit
          />
          <div className="mt-3 space-y-1 text-xs text-muted-foreground">
            {signalPlace ? (
              <p>
                <span className="font-medium text-foreground">Reverse (LocationIQ): </span>
                {signalPlace}
              </p>
            ) : (
              <p>Reverse geocode appears after GPS + valid LocationIQ token (20s tick).</p>
            )}
            {signalLiqError ? <p className="text-destructive">LocationIQ: {signalLiqError}</p> : null}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" /> Live anomalies
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {!anomalies.length ? (
              <p className="text-sm text-muted-foreground">No warning/critical signals on the last ticks.</p>
            ) : (
              anomalies.map((a, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2">
                      <p className="text-sm font-medium">{a.type}</p>
                      <span className="text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full shrink-0">
                        {a.confidence}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground break-words">{a.location}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{a.time}</p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Route density (live)</CardTitle>
          </CardHeader>
          <CardContent>
            {!densityByRoute.length ? (
              <p className="text-sm text-muted-foreground py-8 text-center">
                Load CSV or enable GPS — density recomputes every 20s.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={densityByRoute} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
                  <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(220, 10%, 46%)" domain={[0, 100]} />
                  <YAxis
                    type="category"
                    dataKey="route"
                    tick={{ fontSize: 11 }}
                    stroke="hsl(220, 10%, 46%)"
                    width={132}
                  />
                  <Tooltip />
                  <Bar dataKey="density" fill="hsl(222, 63%, 33%)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
