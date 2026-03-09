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
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background/95 backdrop-blur-xl border-t border-border safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = location === item.url || location.startsWith(item.url + "/");
          return (
            <Link
              key={item.title}
              href={item.url}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-0 px-3 py-1.5 rounded-xl transition-all duration-200 no-underline ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
              data-testid={`mobile-nav-${item.title.toLowerCase()}`}
            >
              <div className={`relative flex items-center justify-center w-6 h-6 ${isActive ? "scale-110" : ""} transition-transform`}>
                <item.icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                {isActive && (
                  <div className="absolute -bottom-1.5 w-1 h-1 rounded-full bg-primary" />
                )}
              </div>
              <span className={`text-[10px] leading-tight font-medium ${isActive ? "font-semibold" : ""}`}>
                {item.title}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
