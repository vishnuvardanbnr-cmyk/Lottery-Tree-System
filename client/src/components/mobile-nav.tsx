import { useLocation, Link } from "wouter";
import { LayoutDashboard, Ticket, Wallet, Users, HeadphonesIcon } from "lucide-react";

const navItems = [
  { title: "Home", url: "/dashboard", icon: LayoutDashboard },
  { title: "Lottery", url: "/lottery", icon: Ticket },
  { title: "Wallet", url: "/wallet", icon: Wallet },
  { title: "Team", url: "/team", icon: Users },
  { title: "Support", url: "/support", icon: HeadphonesIcon },
];

export function MobileNav() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden safe-area-bottom" style={{ background: 'linear-gradient(180deg, rgba(13,5,5,0.95) 0%, rgba(10,4,4,0.98) 100%)', backdropFilter: 'blur(24px) saturate(180%)', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
      <div className="flex items-center justify-around h-[64px] px-2">
        {navItems.map((item) => {
          const isActive = location === item.url || location.startsWith(item.url + "/");
          return (
            <Link
              key={item.title}
              href={item.url}
              className="flex flex-col items-center justify-center gap-1 min-w-0 px-3 py-1.5 rounded-xl transition-all duration-200 no-underline"
              data-testid={`mobile-nav-${item.title.toLowerCase()}`}
            >
              <div className={`relative flex items-center justify-center w-8 h-8 rounded-xl transition-all duration-200 ${isActive ? "" : ""}`} style={isActive ? { background: 'rgba(185,28,28,0.15)', boxShadow: '0 0 12px rgba(185,28,28,0.1)' } : {}}>
                <item.icon className={`w-[18px] h-[18px] transition-colors duration-200 ${isActive ? "text-red-400" : "text-white/25"}`} strokeWidth={isActive ? 2.5 : 1.8} />
              </div>
              <span className={`text-[10px] leading-tight transition-colors duration-200 ${isActive ? "text-red-400 font-bold" : "text-white/25 font-medium"}`}>
                {item.title}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
