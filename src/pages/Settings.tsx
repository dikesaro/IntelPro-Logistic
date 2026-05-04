import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configuration for Nigeria deployments. PWA GPS works on HTTPS (or localhost); grant location permission in
          the browser.
        </p>
      </div>

      <Card className="glass-card">
        <CardHeader className="pb-2"><CardTitle className="text-base">Tracking Preferences</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Enable Real-Time Tracking</p>
              <p className="text-xs text-muted-foreground">Receive live GPS updates from fleet</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Push Notifications</p>
              <p className="text-xs text-muted-foreground">Get alerts for disruptions and delays</p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardHeader className="pb-2"><CardTitle className="text-base">API Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs">LocationIQ access token (maps)</Label>
            <Input readOnly placeholder="Set VITE_LOCATIONIQ_ACCESS_TOKEN in .env (not stored in browser localStorage)" />
            <p className="text-xs text-muted-foreground">
              Create a token at locationiq.com, add HTTP referrer restrictions, and put{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-[11px]">VITE_LOCATIONIQ_ACCESS_TOKEN</code> in{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-[11px]">.env</code>. Restart{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-[11px]">npm run dev</code> after changes.
            </p>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Fleet / GPS ingest URL (optional)</Label>
            <Input placeholder="https://telematics.yourdomain.ng/v1/positions" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Data sync interval (seconds)</Label>
            <Input type="number" placeholder="30" defaultValue={30} />
          </div>
          <Button className="gradient-accent text-accent-foreground">Save configuration</Button>
        </CardContent>
      </Card>
    </div>
  );
}
