import { Home, Search, PlusCircle, User, List } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: Search, label: "Search", path: "/search" },
  { icon: PlusCircle, label: "Create", path: "/create-ride", isCta: true },
  { icon: List, label: "Board", path: "/board" },
  { icon: User, label: "Profile", path: "/profile" },
];

const BottomNav = () => {
  const location = useLocation();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md z-50 md:hidden safe-area-inset-bottom"
    >
      <div className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-full bg-card/85 dark:bg-card/90 backdrop-blur-xl border border-border/70 shadow-elevated">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          if (item.isCta) {
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-label={item.label}
                className={cn(
                  "flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full transition-all duration-200 active:scale-95",
                  isActive
                    ? "bg-gradient-accent text-accent-foreground shadow-md shadow-accent/30 scale-[1.03]"
                    : "bg-gradient-primary text-primary-foreground shadow-md shadow-primary/25 hover:opacity-95"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="text-[11px] font-bold tracking-tight">{item.label}</span>
              </Link>
            );
          }

          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-full flex-1 transition-all duration-200 active:scale-95",
                isActive
                  ? "bg-primary/15 text-primary font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 transition-transform duration-200",
                  isActive && "scale-110"
                )}
              />
              <span className="text-[10px] font-semibold leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
