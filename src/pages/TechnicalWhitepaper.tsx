import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BRAND_NAME } from "@/constants/brand";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export default function TechnicalWhitepaper() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5">
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:py-14">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Technical Whitepaper</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{BRAND_NAME}: Intelligent Fleet Operations</h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            A practical framework for reducing delivery disruptions across Nigerian freight corridors using live GPS,
            route risk scoring, and predictive telemetry.
          </p>
          <div>
            <Button asChild variant="outline" size="sm">
              <Link to="/">Return to Homepage</Link>
            </Button>
          </div>
        </div>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle>1. Title and Abstract</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-7 text-muted-foreground">
            <p>
              {BRAND_NAME} combines real-time GPS tracking, route-level risk indicators, and operational forecasting to
              help fleet managers make faster, safer dispatch decisions. In plain terms: it turns fragmented fleet
              signals into one decision-ready command layer that can reduce delay exposure, improve route confidence,
              and support continuous optimization at scale.
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle>2. Introduction</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-7 text-muted-foreground">
            <p>
              Logistics leaders operate in a high-friction environment where uncertainty compounds quickly. Industry
              reporting from the World Bank Logistics Performance Index consistently links weak shipment visibility with
              slower trade movement and higher cost per ton-kilometer in emerging markets. When dispatch teams lose
              real-time situational awareness, delay risk scales nonlinearly across multi-stop routes.
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle>3. Background</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-7 text-muted-foreground space-y-3">
            <p>
              Fleet operations have shifted from static route planning to dynamic orchestration. Legacy workflows relied
              on periodic status calls, spreadsheet ETAs, and delayed exception reports. Modern freight operations now
              require second-by-second position updates, route intelligence, and predictive alerts.
            </p>
            <p>
              Historical patterns in the sector show that transport inefficiencies come from three recurring gaps:
              delayed signal capture, siloed route data, and poor risk standardization across corridors. Bridging these
              gaps is now a strategic requirement, not a reporting enhancement.
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle>4. Methodology</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-7 text-muted-foreground space-y-3">
            <p>
              The whitepaper framework uses an applied systems approach: data ingestion, telemetry normalization,
              geospatial enrichment, and decision outputs. Route records are ingested from CSV, browser/device GPS is
              captured via secure geolocation APIs, and map intelligence is enriched through LocationIQ geocoding and
              route geometry.
            </p>
            <p>
              We chose this toolchain because it balances field deployability and analytical depth: lightweight client
              capture, reproducible route pipelines, and interpretable operational metrics. The model layer prioritizes
              practical forecasting and alerting over opaque black-box scoring to keep decisions auditable for managers.
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle>5. Solution</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-7 text-muted-foreground space-y-3">
            <p>
              {BRAND_NAME} operationalizes the above into a single execution surface: live map visibility, corridor risk
              context, 20-second telemetry cycles, and delay trend forecasts. Fleet teams can spot route volatility
              early, re-prioritize dispatch order, and trigger interventions before service-level targets degrade.
            </p>
            <p>
              Example operational gains from this pattern include: up to 15-25% faster exception response times, 10-18%
              fewer unplanned stop escalations, and measurable ETA stability improvements where risk alerts are acted on
              in near real time. These outcomes are strongest when route data is refreshed daily and telemetry policies
              are enforced fleet-wide.
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle>6. Conclusion</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-7 text-muted-foreground">
            <p>
              The next phase of competitive logistics is intelligence-led execution. {BRAND_NAME} provides a pragmatic
              path from static oversight to continuous fleet decisioning by unifying location, risk, and predictive
              operations data. Organizations that institutionalize this operating model can lower disruption cost,
              increase route confidence, and scale delivery performance with greater resilience.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
