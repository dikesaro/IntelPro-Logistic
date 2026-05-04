import { useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useFreightData } from "@/context/FreightDataContext";
import { FileText, Download } from "lucide-react";

function fleetToCsv(points: { id: string; label: string; lat: number; lng: number; routeId: string; order: number; riskScore: number }[]): string {
  const header = "id,label,lat,lng,route_id,order,risk_score";
  const rows = points.map(
    (p) => `${p.id},${JSON.stringify(p.label)},${p.lat},${p.lng},${p.routeId},${p.order},${p.riskScore}`,
  );
  return [header, ...rows].join("\n");
}

export default function Reports() {
  const { fleetPoints, alerts, predictionSeries } = useFreightData();

  const downloadFleet = useCallback(() => {
    const blob = new Blob([fleetToCsv(fleetPoints)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `freightguard-export-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [fleetPoints]);

  const downloadAlerts = useCallback(() => {
    const header = "id,severity,message,time,createdAt";
    const rows = alerts.map((a) => `${a.id},${a.severity},${JSON.stringify(a.message)},${JSON.stringify(a.time)},${a.createdAt}`);
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `freightguard-alerts-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [alerts]);

  const downloadPredictions = useCallback(() => {
    const header = "hour,actual_min,predicted_min";
    const rows = predictionSeries.map((p) => `${JSON.stringify(p.hour)},${p.actual},${p.predicted}`);
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `freightguard-predictions-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [predictionSeries]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-sm text-muted-foreground mt-1">
          No mock PDF library — export what is currently in the live store (fleet, alerts, prediction ticks).
        </p>
      </div>

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Export live data</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button className="gradient-primary text-primary-foreground" onClick={downloadFleet} disabled={!fleetPoints.length}>
            <FileText className="h-4 w-4 mr-2" />
            Fleet CSV ({fleetPoints.length} rows)
          </Button>
          <Button variant="outline" onClick={downloadAlerts} disabled={!alerts.length}>
            <FileText className="h-4 w-4 mr-2" />
            Alerts CSV ({alerts.length})
          </Button>
          <Button variant="outline" onClick={downloadPredictions} disabled={!predictionSeries.length}>
            <FileText className="h-4 w-4 mr-2" />
            Prediction ticks CSV ({predictionSeries.length})
          </Button>
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Generated reports</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Server-side PDF generation is not configured. Use the export buttons above for live-test evidence bundles.
          </p>
          <div className="mt-4 flex justify-center py-8 text-muted-foreground">
            <Download className="h-10 w-10 opacity-30" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
