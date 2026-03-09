import { Link, useLocation } from "wouter";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter,
} from "@/components/ui/sidebar";
import { LayoutDashboard, Users, Wallet, Ticket, HeadphonesIcon, User, Shield, LogOut, Zap } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const userNavItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Team", url: "/team", icon: Users },
  { title: "Wallet", url: "/wallet", icon: Wallet },
  { title: "Lottery", url: "/lottery", icon: Ticket },
  { title: "Support", url: "/support", icon: HeadphonesIcon },
  { title: "Profile", url: "/profile", icon: User },
];

const adminNavItems = [
  { title: "Admin Panel", url: "/admin", icon: Shield },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : user?.userId?.slice(0, 2) || "LC";

  return (
    <Sidebar>
      <SidebarHeader className="p-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', boxShadow: '0 2px 8px rgba(185,28,28,0.3)' }}>
            <Zap className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <span className="font-black text-base tracking-tight text-sidebar-foreground">LottoChain</span>
            <p className="text-[10px] text-white/20 font-semibold uppercase tracking-wider">Web3 Lottery</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-widest text-white/15 px-5">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {userNavItems.map((item) => {
                const isActive = location === item.url || location.startsWith(item.url + "/");
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild data-active={isActive}>
                      <Link href={item.url}>
                        <item.icon className="w-4 h-4" />
                        <span className="font-semibold">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {user?.isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-widest text-white/15 px-5">Administration</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminNavItems.map((item) => {
                  const isActive = location.startsWith(item.url);
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild data-active={isActive}>
                        <Link href={item.url}>
                          <item.icon className="w-4 h-4" />
                          <span className="font-semibold">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="p-4" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
        <div className="flex items-center gap-3">
          <Avatar className="w-8 h-8" style={{ boxShadow: '0 0 0 2px rgba(185,28,28,0.15)' }}>
            <AvatarFallback className="text-xs font-bold" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', color: '#fff' }}>
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold truncate text-sidebar-foreground">{user?.name || "Anonymous"}</p>
            <p className="text-[10px] text-white/20 font-mono font-semibold">{user?.userId}</p>
          </div>
          {user?.isAdmin && <Badge variant="secondary" className="text-[9px] shrink-0 font-bold">Admin</Badge>}
          <button onClick={logout} data-testid="button-logout" className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-white/25 hover:text-white/60 transition-colors" style={{ background: 'rgba(255,255,255,0.04)' }}>
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
