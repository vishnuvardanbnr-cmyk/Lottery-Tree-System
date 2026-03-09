import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { AuthProvider, useAuth } from "@/lib/auth";
import NotFound from "@/pages/not-found";
import ConnectPage from "@/pages/connect";
import ActivatePage from "@/pages/activate";
import ProfileSetupPage from "@/pages/profile-setup";
import DashboardPage from "@/pages/dashboard";
import TeamPage from "@/pages/team";
import WalletPage from "@/pages/wallet";
import LotteryPage from "@/pages/lottery";
import LotteryDetailPage from "@/pages/lottery-detail";
import SupportPage from "@/pages/support";
import ProfilePage from "@/pages/profile";
import AdminPage from "@/pages/admin";
import { Skeleton } from "@/components/ui/skeleton";

const AUTH_ROUTES = ["/", "/activate", "/profile-setup"];

function AppContent() {
  const [location] = useLocation();
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-md bg-primary flex items-center justify-center animate-pulse">
            <span className="text-primary-foreground font-bold text-lg">LC</span>
          </div>
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    );
  }

  const isAuthRoute = AUTH_ROUTES.includes(location);
  const showSidebar = user && user.profileComplete && !isAuthRoute;

  if (showSidebar) {
    return (
      <SidebarProvider style={{ "--sidebar-width": "16rem", "--sidebar-width-icon": "3.5rem" } as React.CSSProperties}>
        <div className="flex h-screen w-full overflow-hidden bg-background">
          <AppSidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <header className="flex items-center gap-2 px-4 py-2 border-b border-border bg-background/95 backdrop-blur-sm sticky top-0 z-50">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div className="flex-1" />
            </header>
            <main className="flex-1 overflow-y-auto">
              <Switch>
                <Route path="/dashboard" component={DashboardPage} />
                <Route path="/team" component={TeamPage} />
                <Route path="/wallet" component={WalletPage} />
                <Route path="/lottery" component={LotteryPage} />
                <Route path="/lottery/:id" component={LotteryDetailPage} />
                <Route path="/support" component={SupportPage} />
                <Route path="/profile" component={ProfilePage} />
                <Route path="/admin" component={AdminPage} />
                <Route path="/" component={DashboardPage} />
                <Route component={NotFound} />
              </Switch>
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  // User logged in but profile not complete
  if (user && !user.profileComplete) {
    return (
      <Switch>
        <Route path="/profile-setup" component={ProfileSetupPage} />
        <Route component={ProfileSetupPage} />
      </Switch>
    );
  }

  return (
    <Switch>
      <Route path="/" component={ConnectPage} />
      <Route path="/activate" component={ActivatePage} />
      <Route path="/profile-setup" component={ProfileSetupPage} />
      <Route component={ConnectPage} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <AppContent />
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
