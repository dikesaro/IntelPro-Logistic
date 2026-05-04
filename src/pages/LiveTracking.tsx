import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LocationIQMap } from "@/components/map/LocationIQMap";
import { useFreightData } from "@/context/FreightDataContext";
import { NIGERIA_MAP_CENTER, NIGERIA_MAP_ZOOM } from "@/data/nigeria";
import { getLocationIqAccessToken } from "@/lib/map/locationiq";
import { riskScoreColor } from "@/lib/freight/riskColor";
import { MapPin, Gauge, Radio } from "lucide-react";

const FLEET_SPEED_MAX_KMH = 120;

export default function LiveTracking() {
  const liqToken = getLocationIqAccessToken();
  const {
    fleetPoints,
    routePolylines,
    userPosition,
    userSpeedKmh,
    geoError,
    dismissGeoMessage,
    trackingActive,
    startLiveTracking,
    stopLiveTracking,
    signalPlace,
  } = useFreightData();

  const fleetMarkers = fleetPoints.map((p) => ({
    id: p.id,
    lat: p.lat,
    lng: p.lng,
    label: `${p.label} · ${p.routeId}`,
    color: riskScoreColor(p.riskScore),
  }));

  const feedRows: { id: string; title: string; subtitle: string; eta: string; dot: string }[] = [];
  if (trackingActive && userPosition) {
    feedRows.push({
      id: "pwa-you",
      title: "You (PWA GPS)",
      subtitle: signalPlace ?? `${userPosition.lat.toFixed(5)}, ${userPosition.lng.toFixed(5)}`,
      eta: `${Math.round(userSpeedKmh)} km/h`,
      dot: userSpeedKmh > 3 ? "bg-success" : "bg-warning",
    });
  }
  for (const p of fleetPoints) {
    feedRows.push({
      id: `csv-${p.id}`,
      title: p.label,
      subtitle: `${p.routeId} · risk ${p.riskScore}`,
      eta: "CSV plan",
      dot: "bg-primary",
    });
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Live tracking</h1>
          <p className="text-sm text-muted-foreground mt-1">
            PWA geolocation (install app / use HTTPS). Feed merges your device with ingested CSV points.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!trackingActive ? (
            <Button className="gradient-primary text-primary-foreground" onClick={startLiveTracking}>
              <Radio className="h-4 w-4 mr-2" />
              Start GPS (PWA)
            </Button>
          ) : (
            <Button variant="outline" onClick={stopLiveTracking}>
              Stop GPS
            </Button>
          )}
        </div>
      </div>

      {geoError ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
          <p className="text-sm text-destructive flex-1 min-w-0">{geoError}</p>
          <Button type="button" variant="outline" size="sm" className="shrink-0 border-destructive/40" onClick={dismissGeoMessage}>
            Dismiss
          </Button>
        </div>
      ) : null}

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Real-time GPS tracking</CardTitle>
        </CardHeader>
        <CardContent>
          <LocationIQMap
            accessToken={liqToken}
            center={NIGERIA_MAP_CENTER}
            zoom={NIGERIA_MAP_ZOOM}
            heightPx={320}
            markers={fleetMarkers}
            polylines={routePolylines}
            userMarker={userPosition ? { lat: userPosition.lat, lng: userPosition.lng, label: "You (PWA)" } : null}
            scrollWheelZoom
            autoFit={false}
          />
          <p className="mt-2 text-xs text-muted-foreground">
            Map stays stable while you move (no auto zoom on every GPS fix). CSV routes still draw from LocationIQ
            directions.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="h-4 w-4" /> Live location feed
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {feedRows.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Start GPS above or upload a fleet CSV on Data Ingestion to populate this feed.
              </p>
            ) : (
              feedRows.map((v) => (
                <div key={v.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`h-2 w-2 rounded-full shrink-0 ${v.dot}`} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{v.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{v.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0 ml-2">{v.eta}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Gauge className="h-4 w-4" /> Your speed (PWA)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {!trackingActive ? (
              <p className="text-sm text-muted-foreground">Start GPS to see live speed from your device.</p>
            ) : (
              <div className="flex items-center gap-4">
                <span className="text-xs font-medium w-20">Device</span>
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      userSpeedKmh > 80 ? "bg-success" : userSpeedKmh > 40 ? "bg-warning" : "bg-muted-foreground"
                    }`}
                    style={{ width: `${Math.min(100, (userSpeedKmh / FLEET_SPEED_MAX_KMH) * 100)}%` }}
                  />
                </div>
                <span className="text-xs font-mono w-16 text-right">{Math.round(userSpeedKmh)} km/h</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
