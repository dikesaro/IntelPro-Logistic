import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFreightData } from "@/context/FreightDataContext";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function Simulation() {
  const { predictionSeries } = useFreightData();
  const data = predictionSeries.map((p) => ({
    t: p.hour,
    delayH: p.actual / 60,
    forecastH: p.predicted / 60,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Simulation</h1>
        <p className="text-sm text-muted-foreground mt-1">
          What-if sliders were removed — this view replays the same live delay samples used on the prediction engine
          (20s cadence).
        </p>
      </div>

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Replay: live delay samples</CardTitle>
        </CardHeader>
        <CardContent>
          {!data.length ? (
            <p className="text-sm text-muted-foreground py-12 text-center">
              No samples yet. Start GPS or ingest CSV, then wait for telemetry ticks.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
                <XAxis dataKey="t" tick={{ fontSize: 11 }} stroke="hsl(220, 10%, 46%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(220, 10%, 46%)" unit="h" />
                <Tooltip />
                <Line type="monotone" dataKey="delayH" stroke="hsl(222, 63%, 33%)" strokeWidth={2} dot={{ r: 3 }} name="Tick estimate" />
                <Line
                  type="monotone"
                  dataKey="forecastH"
                  stroke="hsl(18, 100%, 60%)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ r: 3 }}
                  name="Smoothed"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
