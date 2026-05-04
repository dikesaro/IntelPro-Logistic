import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFreightData } from "@/context/FreightDataContext";
import { LocationIQMap } from "@/components/map/LocationIQMap";
import { getLocationIqAccessToken } from "@/lib/map/locationiq";
import { NIGERIA_MAP_CENTER, NIGERIA_MAP_ZOOM } from "@/data/nigeria";
import { riskScoreColor } from "@/lib/freight/riskColor";

export default function Optimization() {
  const liqToken = getLocationIqAccessToken();
  const { fleetPoints, routePolylines, userPosition } = useFreightData();

  const markers = fleetPoints.map((p) => ({
    id: p.id,
    lat: p.lat,
    lng: p.lng,
    label: p.label,
    color: riskScoreColor(p.riskScore),
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Optimization</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Scenario optimisers are not shipped with mock savings. The map below mirrors your live CSV geometry + PWA
          position; plug an OR-Tools / VRP backend to propose alternatives.
        </p>
      </div>

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Live geometry (same as operations map)</CardTitle>
        </CardHeader>
        <CardContent>
          <LocationIQMap
            accessToken={liqToken}
            center={NIGERIA_MAP_CENTER}
            zoom={NIGERIA_MAP_ZOOM}
            heightPx={280}
            markers={markers}
            polylines={routePolylines}
            userMarker={userPosition ? { lat: userPosition.lat, lng: userPosition.lng, label: "You (PWA)" } : null}
            scrollWheelZoom
            autoFit
          />
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Recommended freight plan</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            No canned “time saved / ₦ impact” rows. When your solver API is ready, render candidate legs here by diffing
            against <code className="text-xs">routePolylines</code> from the shared store.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
