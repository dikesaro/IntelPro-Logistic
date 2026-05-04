import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { useFreightData } from "@/context/FreightDataContext";
import { FileText, MapPin, Radio, LogIn, Navigation } from "lucide-react";
import { BRAND_NAME, BRAND_TAGLINE } from "@/constants/brand";

export default function Landing() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { startLiveTracking, stopLiveTracking, trackingActive, userPosition, geoError, dismissGeoMessage } =
    useFreightData();

  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [locStatus, setLocStatus] = useState<string | null>(null);

  const handleStartLocation = () => {
    dismissGeoMessage();
    setLocStatus(null);
    startLiveTracking();
  };

  const handleStopLocation = () => {
    stopLiveTracking();
    setLocStatus("GPS stopped. Start again anytime.");
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (login(user, password)) {
      navigate("/dashboard", { replace: true });
    } else {
      setLoginError("Invalid credentials. Demo: user fleet · password manager");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5">
      <header className="border-b bg-card/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-black text-sm tracking-tight">
              IL
            </div>
            <div>
              <p className="text-sm font-bold tracking-wide">{BRAND_NAME}</p>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{BRAND_TAGLINE}</p>
            </div>
          </div>
          <nav className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/whitepaper">
                <FileText className="h-4 w-4" />
                Technical Whitepaper
              </Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-12">
        <div className="text-center space-y-3">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Welcome to {BRAND_NAME}</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
            Try live location on this device, or sign in as a fleet manager to open the operations dashboard.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="glass-card border-primary/20">
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 mb-2">
                <Navigation className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-lg">Try location detection</CardTitle>
              <CardDescription>
                Tap <strong>Start</strong> to request browser GPS. We use the same live tracker as the app (allow
                location when prompted). Works best on HTTPS or localhost.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {!trackingActive ? (
                  <Button type="button" className="gradient-primary text-primary-foreground" onClick={handleStartLocation}>
                    <Radio className="h-4 w-4 mr-2" />
                    Start
                  </Button>
                ) : (
                  <Button type="button" variant="outline" onClick={handleStopLocation}>
                    Stop GPS
                  </Button>
                )}
              </div>
              {geoError ? (
                <p className="text-sm text-destructive border border-destructive/30 rounded-md px-3 py-2 bg-destructive/5">
                  {geoError}
                </p>
              ) : null}
              {userPosition ? (
                <div className="rounded-lg border bg-muted/40 px-3 py-2 text-sm font-mono text-foreground">
                  <span className="text-muted-foreground font-sans text-xs block mb-1">Last fix</span>
                  {userPosition.lat.toFixed(5)}, {userPosition.lng.toFixed(5)}
                  {userPosition.accuracy != null ? (
                    <span className="text-muted-foreground font-sans text-xs block mt-1">
                      ±{Math.round(userPosition.accuracy)} m accuracy
                    </span>
                  ) : null}
                </div>
              ) : trackingActive ? (
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <MapPin className="h-4 w-4 animate-pulse" />
                  Waiting for first GPS fix…
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">{locStatus ?? "Location not started yet."}</p>
              )}
            </CardContent>
          </Card>

          <Card className="glass-card border-border">
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 mb-2">
                <LogIn className="h-5 w-5 text-accent" />
              </div>
              <CardTitle className="text-lg">Fleet manager sign in</CardTitle>
              <CardDescription>
                Demo account: username <code className="text-xs bg-muted px-1 py-0.5 rounded">fleet</code> · password{" "}
                <code className="text-xs bg-muted px-1 py-0.5 rounded">manager</code>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="landing-user">Username</Label>
                  <Input
                    id="landing-user"
                    autoComplete="username"
                    value={user}
                    onChange={(e) => setUser(e.target.value)}
                    placeholder="fleet"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="landing-pass">Password</Label>
                  <Input
                    id="landing-pass"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
                {loginError ? <p className="text-sm text-destructive">{loginError}</p> : null}
                <Button type="submit" className="w-full gradient-accent text-accent-foreground">
                  Sign in to dashboard
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
