import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Sun, Moon, User, Mail, Shield, Building2, Calendar } from "lucide-react";

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  org_admin: "Org Admin",
  hr_manager: "HR Manager",
  verification_exec: "Verification Exec",
  finance: "Finance",
  candidate: "Candidate",
};

const ROLE_COLORS: Record<string, string> = {
  super_admin: "bg-primary/20 text-primary border-primary/30",
  org_admin: "bg-accent/20 text-accent border-accent/30",
  hr_manager: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  verification_exec: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  finance: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  candidate: "bg-muted text-muted-foreground border-border",
};

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 py-3">
      <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{label}</p>
        <p className="text-sm font-medium text-foreground truncate">{value}</p>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const initials = user?.name
    ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "??";

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "—";

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your account and preferences</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 border-card-border bg-card">
          <CardContent className="pt-8 pb-6 flex flex-col items-center text-center gap-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-primary/25">
              {initials}
            </div>
            <div>
              <h2 className="text-lg font-semibold">{user?.name ?? "—"}</h2>
              <p className="text-sm text-muted-foreground">{user?.email ?? "—"}</p>
            </div>
            {user?.role && (
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${ROLE_COLORS[user.role] ?? ROLE_COLORS.candidate}`}>
                {ROLE_LABELS[user.role] ?? user.role}
              </span>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2 border-card-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Account Details</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            <InfoRow icon={User} label="Full Name" value={user?.name ?? "—"} />
            <InfoRow icon={Mail} label="Email Address" value={user?.email ?? "—"} />
            <InfoRow icon={Shield} label="Role" value={ROLE_LABELS[user?.role ?? ""] ?? user?.role ?? "—"} />
            <InfoRow icon={Building2} label="Company ID" value={user?.companyId != null ? `#${user.companyId}` : "—"} />
            <InfoRow icon={Calendar} label="Member Since" value={joinedDate} />
          </CardContent>
        </Card>

        <Card className="md:col-span-3 border-card-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Appearance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                {theme === "dark" ? (
                  <Moon className="w-5 h-5 text-primary" />
                ) : (
                  <Sun className="w-5 h-5 text-yellow-500" />
                )}
                <div>
                  <Label className="text-sm font-medium">
                    {theme === "dark" ? "Dark Mode" : "Light Mode"}
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {theme === "dark"
                      ? "Currently using the dark futuristic theme"
                      : "Currently using the light clean theme"}
                  </p>
                </div>
              </div>
              <Switch
                checked={theme === "dark"}
                onCheckedChange={toggleTheme}
              />
            </div>
            <Separator className="my-4" />
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">Color Scheme</p>
                <p className="text-xs text-muted-foreground mt-0.5">Blue / Violet accent gradients</p>
              </div>
              <div className="flex gap-2">
                <div className="w-5 h-5 rounded-full bg-blue-500 border-2 border-primary shadow shadow-blue-500/30" />
                <div className="w-5 h-5 rounded-full bg-violet-500 border-2 border-transparent" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
