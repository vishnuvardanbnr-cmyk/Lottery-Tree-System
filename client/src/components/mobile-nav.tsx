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
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-white/[0.06] safe-area-bottom" style={{ background: 'rgba(13,5,5,0.92)', backdropFilter: 'blur(20px) saturate(180%)' }}>
      <div className="flex items-center justify-around h-[60px] px-1">
        {navItems.map((item) => {
          const isActive = location === item.url || location.startsWith(item.url + "/");
          return (
            <Link
              key={item.title}
              href={item.url}
              className="flex flex-col items-center justify-center gap-1 min-w-0 px-3 py-1 rounded-xl transition-all duration-200 no-underline"
              data-testid={`mobile-nav-${item.title.toLowerCase()}`}
            >
              <div className={`relative flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-200 ${isActive ? "bg-red-500/15" : ""}`}>
                <item.icon className={`w-[18px] h-[18px] transition-colors duration-200 ${isActive ? "text-red-400" : "text-white/30"}`} strokeWidth={isActive ? 2.5 : 1.8} />
              </div>
              <span className={`text-[10px] leading-tight transition-colors duration-200 ${isActive ? "text-red-400 font-bold" : "text-white/30 font-medium"}`}>
                {item.title}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
