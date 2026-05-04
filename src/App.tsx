import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { FreightDataProvider } from "@/context/FreightDataContext";
import { AuthProvider } from "@/context/AuthContext";
import { RouteSeo } from "@/seo/RouteSeo";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedLayout } from "@/components/ProtectedLayout";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import DataIngestion from "./pages/DataIngestion";
import LiveTracking from "./pages/LiveTracking";
import SignalProcessing from "./pages/SignalProcessing";
import PredictionEngine from "./pages/PredictionEngine";
import RiskMap from "./pages/RiskMap";
import Optimization from "./pages/Optimization";
import Simulation from "./pages/Simulation";
import Reports from "./pages/Reports";
import SettingsPage from "./pages/Settings";
import NotFound from "./pages/NotFound";
import TechnicalWhitepaper from "./pages/TechnicalWhitepaper";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <RouteSeo />
          <FreightDataProvider>
            <AuthProvider>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/whitepaper" element={<TechnicalWhitepaper />} />
                <Route element={<ProtectedLayout />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/data-ingestion" element={<DataIngestion />} />
                  <Route path="/live-tracking" element={<LiveTracking />} />
                  <Route path="/signal-processing" element={<SignalProcessing />} />
                  <Route path="/prediction-engine" element={<PredictionEngine />} />
                  <Route path="/risk-map" element={<RiskMap />} />
                  <Route path="/optimization" element={<Optimization />} />
                  <Route path="/simulation" element={<Simulation />} />
                  <Route path="/reports" element={<Reports />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AuthProvider>
          </FreightDataProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
