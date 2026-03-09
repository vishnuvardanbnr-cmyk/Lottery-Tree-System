import { useEffect } from "react";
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Zap } from "lucide-react";
import { Link } from "wouter";
import { MobileNav } from "@/components/mobile-nav";

const AUTH_ROUTES = ["/", "/profile-setup"];

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    const main = document.querySelector("main");
    if (main) main.scrollTo(0, 0);
    else window.scrollTo(0, 0);
  }, [location]);
  return null;
}

function AppContent() {
  const [location] = useLocation();
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center animate-pulse shadow-lg" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' }}>
            <Zap className="w-7 h-7 text-amber-300" />
          </div>
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    );
  }

  const isAuthRoute = AUTH_ROUTES.includes(location);
  const showSidebar = user && user.profileComplete && !isAuthRoute;

  if (showSidebar) {
    const initials = user?.name
      ? user.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()
      : "LC";

    return (
      <SidebarProvider style={{ "--sidebar-width": "16rem", "--sidebar-width-icon": "3.5rem" } as React.CSSProperties}>
        <div className="flex h-screen w-full overflow-hidden bg-background">
          <AppSidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <header className="flex items-center gap-3 px-4 h-14 sticky top-0 z-50" style={{ background: 'linear-gradient(180deg, rgba(13,5,5,0.96) 0%, rgba(13,5,5,0.92) 100%)', backdropFilter: 'blur(24px) saturate(180%)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div className="flex items-center gap-2.5 md:hidden">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', boxShadow: '0 2px 8px rgba(185,28,28,0.3)' }}>
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                </div>
                <span className="font-black text-sm tracking-tight">LottoChain</span>
              </div>
              <div className="flex-1" />
              <Link href="/profile">
                <Avatar className="w-8 h-8 cursor-pointer" style={{ boxShadow: '0 0 0 2px rgba(185,28,28,0.2)' }} data-testid="avatar-profile">
                  <AvatarFallback className="text-xs font-bold" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', color: '#fff' }}>
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </Link>
            </header>
            <ScrollToTop />
            <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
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
            <MobileNav />
          </div>
        </div>
      </SidebarProvider>
    );
  }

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
