import { Outlet, useNavigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Bell, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

export function AppLayout({ children }: { children?: React.ReactNode }) {
  const { logout, username } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center justify-between border-b bg-card px-4 shrink-0">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground hidden sm:inline">
                {username ? `Signed in as ${username}` : null}
              </span>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-4 w-4" />
                <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-accent text-[8px] font-bold flex items-center justify-center text-accent-foreground">
                  3
                </span>
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5" onClick={handleLogout}>
                <LogOut className="h-3.5 w-3.5" />
                Log out
              </Button>
              <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center text-[10px] font-black tracking-tight text-primary-foreground">
                IL
              </div>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-6">{children ?? <Outlet />}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
