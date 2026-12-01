import { useEffect, useState } from "react";
import {
  Bell,
  CheckCircle2,
  Clock,
  Trash2,
  Info,
  Car,
  Sun,
  Moon,
  Home,
  Search,
  PlusCircle,
  List,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTheme } from "next-themes";
import { useNotifications } from "../context/NotificationContext";
import { formatDate } from "../utils/dateUtils";
import { cn } from "@/lib/utils";

interface HeaderProps {
  userName?: string;
  userAvatar?: string;
  showNotification?: boolean;
}

const desktopNavItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: Search, label: "Search", path: "/search" },
  { icon: List, label: "Board", path: "/board" },
  { icon: PlusCircle, label: "Offer Ride", path: "/create-ride", isCta: true },
];

const Header = ({ userName = "Guest", userAvatar, showNotification = true }: HeaderProps) => {
  const initials = (userName || "Guest").split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase() || "G";
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  const getIcon = (type: string) => {
    switch (type) {
      case "ride_request_accepted": return <CheckCircle2 className="h-4 w-4 text-success" />;
      case "ride_request_rejected": return <Trash2 className="h-4 w-4 text-destructive" />;
      case "ride_request_received": return <Info className="h-4 w-4 text-primary" />;
      default: return <Clock className="h-4 w-4 text-warning" />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case "ride_request_accepted": return "bg-success/15";
      case "ride_request_rejected": return "bg-destructive/15";
      case "ride_request_received": return "bg-primary/15";
      default: return "bg-warning/15";
    }
  };

  const timeAgo = (date: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return "just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return formatDate(date);
  };

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border/70">
      <div className="container flex items-center justify-between h-16 px-4 gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-md shadow-primary/25 transition-transform duration-200 group-hover:scale-105">
            <Car className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="flex flex-col justify-center">
            <h1 className="text-xl font-extrabold tracking-[-0.04em] leading-none mb-0.5">
              <span className="text-gradient-primary">Smart</span>
              <span className="font-semibold text-foreground/85">pool</span>
            </h1>
            <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-widest pl-[1px] flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent" />
              Campus Rides
            </p>
          </div>
        </Link>

        {/* Cleaner Desktop Floating Pill Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 p-1 rounded-full bg-secondary/70 border border-border/60 shadow-soft"
        >
          {desktopNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200",
                  isActive
                    ? item.isCta
                      ? "bg-gradient-accent text-accent-foreground shadow-sm shadow-accent/25"
                      : "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                    : item.isCta
                      ? "text-accent hover:bg-accent/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-background/70"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {/* Quick Light/Dark Mode Toggle */}
          <Button
            variant="ghost"
            size="icon"
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="rounded-full h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-secondary/80"
          >
            {isDark ? <Sun className="h-4 w-4 text-warning" /> : <Moon className="h-4 w-4" />}
          </Button>

          {showNotification && (
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Notifications"
                  className="relative rounded-full h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-secondary/80"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full animate-pulse-soft ring-2 ring-background" />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-0 mr-4 rounded-2xl overflow-hidden shadow-elevated">
                <div className="flex items-center justify-between px-4 py-3 border-b bg-secondary/30">
                  <h3 className="font-semibold text-sm">Notifications</h3>
                  {unreadCount > 0 && <span className="text-xs text-primary font-semibold">{unreadCount} New</span>}
                </div>
                <div className="flex flex-col max-h-[300px] overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map((notif) => (
                      <div
                        key={notif._id}
                        className={`flex items-start gap-3 p-4 border-b hover:bg-muted/50 transition-colors cursor-pointer ${!notif.isRead ? 'bg-primary/5' : ''}`}
                        onClick={() => {
                          markAsRead(notif._id);
                          if (notif.meta?.rideId) {
                            navigate(`/ride/${notif.meta.rideId}`);
                          }
                        }}
                      >
                        <div className={`mt-0.5 ${getIconBg(notif.type)} p-1.5 rounded-full shrink-0`}>
                          {getIcon(notif.type)}
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className="text-sm font-medium leading-none">{notif.title}</p>
                          <p className="text-xs text-muted-foreground line-clamp-2">{notif.message}</p>
                          <p className="text-[10px] text-muted-foreground font-medium">{timeAgo(notif.createdAt)}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-muted-foreground text-sm">
                      No notifications yet
                    </div>
                  )}
                </div>
                <div className="p-2 border-t text-center bg-muted/20">
                  <Button
                    variant="ghost"
                    className="w-full text-xs h-8 font-semibold text-primary hover:text-primary hover:bg-primary/10 rounded-xl"
                    size="sm"
                    onClick={() => navigate("/notifications")}
                  >
                    View all notifications
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          )}

          <Link to="/profile" aria-label="Profile">
            <Avatar className="h-9 w-9 ring-2 ring-primary/25 transition-all hover:ring-primary/60">
              <AvatarImage src={userAvatar} alt={userName} />
              <AvatarFallback className="bg-primary/15 text-primary text-sm font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;
