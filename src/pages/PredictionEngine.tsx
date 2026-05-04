import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useFreightData } from "@/context/FreightDataContext";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function PredictionEngine() {
  const { predictionSeries, highRiskRows, lastTickAt } = useFreightData();

  const chartData = predictionSeries.map((p) => ({
    hour: p.hour,
    actual: p.actual / 60,
    predicted: p.predicted / 60,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Prediction engine</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Live delay curve from 20s telemetry ticks (GPS idle/speed + CSV context). High-risk table is derived from
          ingested <code className="text-xs">risk_score</code> per <code className="text-xs">route_id</code>.
        </p>
        {lastTickAt ? (
          <p className="text-xs text-muted-foreground mt-1">
            Last tick:{" "}
            {new Date(lastTickAt).toLocaleString("en-NG", { timeZone: "Africa/Lagos", hour12: false })} WAT
          </p>
        ) : null}
      </div>

      <div className="flex gap-2 flex-wrap">
        {["Delay prediction", "Disruption forecast", "Route risk classification"].map((m, i) => (
          <Button key={m} variant={i === 0 ? "default" : "outline"} size="sm" className={i === 0 ? "gradient-primary text-primary-foreground" : ""}>
            {m}
          </Button>
        ))}
      </div>

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Predicted delays (live)</CardTitle>
        </CardHeader>
        <CardContent>
          {!chartData.length ? (
            <p className="text-sm text-muted-foreground py-12 text-center">
              Waiting for telemetry samples… Enable GPS (Live Tracking) and/or upload CSV. Points appear every 20
              seconds.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
                <XAxis dataKey="hour" tick={{ fontSize: 11 }} stroke="hsl(220, 10%, 46%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(220, 10%, 46%)" unit="h" />
                <Tooltip />
                <Line type="monotone" dataKey="actual" stroke="hsl(222, 63%, 33%)" strokeWidth={2} dot={{ r: 3 }} name="Estimated (tick)" />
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

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">High-risk routes (from CSV)</CardTitle>
        </CardHeader>
        <CardContent>
          {!highRiskRows.length ? (
            <p className="text-sm text-muted-foreground">No CSV routes loaded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    {["Route", "Risk score", "Est. delay", "Primary factor"].map((h) => (
                      <th key={h} className="text-left py-2 px-3 text-xs font-medium text-muted-foreground uppercase">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {highRiskRows.map((r) => (
                    <tr key={r.route} className="border-b border-border/50">
                      <td className="py-2.5 px-3 font-medium">{r.route}</td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${r.risk * 100}%`,
                                backgroundColor:
                                  r.risk > 0.7 ? "hsl(0, 84%, 60%)" : r.risk > 0.5 ? "hsl(38, 92%, 50%)" : "hsl(142, 72%, 42%)",
                              }}
                            />
                          </div>
                          <span className="text-xs font-mono">{(r.risk * 100).toFixed(0)}%</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3">{r.delay}</td>
                      <td className="py-2.5 px-3 text-muted-foreground">{r.factor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
