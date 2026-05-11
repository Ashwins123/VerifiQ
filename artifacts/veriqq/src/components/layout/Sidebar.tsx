import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Link, useLocation } from "wouter";
import { useLogout } from "@workspace/api-client-react";
import {
  LayoutDashboard, Building2, Users, FileText, CheckSquare,
  ShieldCheck, Tag, UploadCloud, PieChart, Receipt, Wallet,
  Activity, Bell, LifeBuoy, LogOut, Sun, Moon,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/users", label: "User Management", icon: Users },
  { href: "/candidates", label: "Candidates", icon: FileText },
  { href: "/checks", label: "Verification Checks", icon: CheckSquare },
  { href: "/check-types", label: "Check Types", icon: ShieldCheck },
  { href: "/pricing", label: "Pricing", icon: Tag },
  { href: "/bulk-upload", label: "Bulk Upload", icon: UploadCloud },
  { href: "/reports", label: "Reports", icon: PieChart },
  { href: "/invoices", label: "Invoices", icon: Receipt },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/transactions", label: "Transactions", icon: Activity },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/support", label: "Support", icon: LifeBuoy },
  { href: "/activity-logs", label: "Activity Logs", icon: Activity },
];

export function Sidebar() {
  const [location] = useLocation();
  const { logout: clearAuth, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const logoutMutation = useLogout();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } finally {
      clearAuth();
      setLocation("/login");
    }
  };

  const initials = user?.name
    ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "??";

  const avatarSrc = user?.avatarUrl ? `/api/storage${user.avatarUrl}` : null;

  return (
    <div className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col h-screen fixed top-0 left-0">
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">VerifiQ</h1>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = location.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-sidebar-border space-y-1">
        <Link
          href="/profile"
          className={`flex items-center gap-3 px-3 py-2 w-full rounded-md text-sm font-medium transition-colors ${
            location.startsWith("/profile")
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
          }`}
        >
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt="avatar"
              className="w-5 h-5 rounded-full object-cover shrink-0 ring-1 ring-primary/40"
            />
          ) : (
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-[8px] font-bold text-white shrink-0">
              {initials}
            </div>
          )}
          <span className="truncate">{user?.name ?? "Profile"}</span>
        </Link>

        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-sidebar-accent transition-colors"
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 shrink-0" />
          ) : (
            <Moon className="w-4 h-4 shrink-0" />
          )}
          {theme === "dark" ? "Light Mode" : "Dark Mode"}
        </button>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-md text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Logout
        </button>
      </div>
    </div>
  );
}
