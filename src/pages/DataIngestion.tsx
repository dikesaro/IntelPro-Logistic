import { useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFreightData } from "@/context/FreightDataContext";
import { Upload, FileSpreadsheet, Download } from "lucide-react";

export default function DataIngestion() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { fleetPoints, csvFileName, csvParseErrors, loadCsvText, clearAll } = useFreightData();
  const [sourceName, setSourceName] = useState("");
  const [kind, setKind] = useState<string>("fleet");

  const onFile = async (files: FileList | null) => {
    const f = files?.[0];
    if (!f) return;
    const text = await f.text();
    loadCsvText(text, f.name);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Data ingestion</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Upload fleet / route CSV — no mock rows. Required columns: <code className="text-xs">lat</code>,{" "}
          <code className="text-xs">lng</code>. Optional: <code className="text-xs">id</code>,{" "}
          <code className="text-xs">label</code>, <code className="text-xs">route_id</code>,{" "}
          <code className="text-xs">order</code>, <code className="text-xs">risk_score</code>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base">Upload CSV</CardTitle>
          </CardHeader>
          <CardContent>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => void onFile(e.target.files)}
            />
            <button
              type="button"
              className="w-full border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer bg-transparent"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-10 w-10 mx-auto text-muted-foreground" />
              <p className="mt-3 text-sm font-medium">Click to choose a CSV file</p>
              <p className="text-xs text-muted-foreground mt-1">Parses in-browser — data is shared app-wide instantly</p>
            </button>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" asChild>
                <a href="/fleet-sample.csv" download>
                  <Download className="h-4 w-4 mr-2" />
                  Download sample CSV
                </a>
              </Button>
              <Button variant="ghost" size="sm" onClick={clearAll} disabled={!fleetPoints.length}>
                Clear ingested data
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base">Source metadata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Data source name</Label>
              <Input
                placeholder="e.g., Apapa northbound week 12"
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Dataset type</Label>
              <Select value={kind} onValueChange={setKind}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fleet">Fleet / waypoints</SelectItem>
                  <SelectItem value="route">Route geometry (via waypoints)</SelectItem>
                  <SelectItem value="risk">Risk annotations</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-muted-foreground">
              Metadata is local UI only for now; ingestion always loads waypoint rows into the live freight store.
            </p>
          </CardContent>
        </Card>
      </div>

      {csvParseErrors.length ? (
        <Card className="border-destructive/40 glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-destructive">Parse warnings</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="text-sm list-disc pl-5 space-y-1">
              {csvParseErrors.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4" /> Ingested points
            {csvFileName ? (
              <span className="text-xs font-normal text-muted-foreground">· {csvFileName}</span>
            ) : null}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!fleetPoints.length ? (
            <p className="text-sm text-muted-foreground">No rows loaded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    {["ID", "Label", "Lat", "Lng", "Route", "Order", "Risk"].map((h) => (
                      <th key={h} className="text-left py-2 px-3 text-xs font-medium text-muted-foreground uppercase">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {fleetPoints.map((row) => (
                    <tr key={`${row.id}-${row.order}`} className="border-b border-border/50">
                      <td className="py-2.5 px-3 font-medium">{row.id}</td>
                      <td className="py-2.5 px-3">{row.label}</td>
                      <td className="py-2.5 px-3 font-mono text-xs">{row.lat.toFixed(5)}</td>
                      <td className="py-2.5 px-3 font-mono text-xs">{row.lng.toFixed(5)}</td>
                      <td className="py-2.5 px-3">{row.routeId}</td>
                      <td className="py-2.5 px-3">{row.order}</td>
                      <td className="py-2.5 px-3">{row.riskScore}</td>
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
