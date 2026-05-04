import {
  LayoutDashboard,
  Database,
  MapPin,
  Radio,
  Brain,
  Shield,
  Route,
  FlaskConical,
  FileText,
  Settings,
} from "lucide-react";
import { BRAND_NAME, BRAND_TAGLINE } from "@/constants/brand";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Data Ingestion", url: "/data-ingestion", icon: Database },
  { title: "Live Tracking", url: "/live-tracking", icon: MapPin },
  { title: "Signal Processing", url: "/signal-processing", icon: Radio },
  { title: "Prediction Engine", url: "/prediction-engine", icon: Brain },
  { title: "Risk Map", url: "/risk-map", icon: Shield },
  { title: "Optimization", url: "/optimization", icon: Route },
  { title: "Simulation", url: "/simulation", icon: FlaskConical },
  { title: "Reports", url: "/reports", icon: FileText },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground font-black text-xs tracking-tight">
            IL
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-wide text-sidebar-accent-foreground">
                {BRAND_NAME}
              </span>
              <span className="text-[10px] text-sidebar-foreground/60 uppercase tracking-widest">
                {BRAND_TAGLINE}
              </span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive =
                  item.url === "/dashboard"
                    ? location.pathname === "/dashboard"
                    : location.pathname.startsWith(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <NavLink
                        to={item.url}
                        end={item.url === "/dashboard"}
                        className="transition-colors"
                        activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      >
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        {!collapsed && (
          <div className="rounded-lg bg-sidebar-accent/50 p-3">
            <p className="text-[11px] text-sidebar-foreground/60">
              System Status
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-success animate-pulse-glow" />
              <span className="text-xs text-sidebar-accent-foreground">All systems operational</span>
            </div>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
