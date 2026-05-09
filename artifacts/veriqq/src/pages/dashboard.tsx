import { AppLayout } from "@/components/layout/AppLayout";
import {
  useGetDashboardStats,
  useGetVerificationTrends,
  useGetCheckStatusBreakdown,
  useGetRecentActivity,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import {
  Building2, Users, ShieldCheck, AlertTriangle, TrendingUp,
  Wallet, Activity, CheckCircle2, Clock, XCircle
} from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";

const CHART_COLORS = {
  primary: "hsl(220 90% 60%)",
  accent: "hsl(250 80% 65%)",
  emerald: "hsl(160 60% 45%)",
  red: "hsl(0 70% 50%)",
  yellow: "hsl(40 90% 50%)",
  gray: "hsl(220 15% 40%)",
};

const STATUS_CHART_COLORS: Record<string, string> = {
  completed: CHART_COLORS.emerald,
  in_progress: CHART_COLORS.primary,
  pending: CHART_COLORS.yellow,
  failed: CHART_COLORS.red,
  on_hold: CHART_COLORS.gray,
};

const ACTIVITY_ICONS: Record<string, React.ElementType> = {
  authentication: CheckCircle2,
  candidates: Users,
  checks: ShieldCheck,
  invoices: TrendingUp,
  companies: Building2,
  wallet: Wallet,
  "bulk upload": Activity,
};

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading } = useGetDashboardStats();
  const { data: trends } = useGetVerificationTrends();
  const { data: breakdown } = useGetCheckStatusBreakdown();
  const { data: activity } = useGetRecentActivity();

  const statCards = stats ? [
    { label: "Total Companies", value: stats.totalCompanies, icon: Building2, change: "+2 this month", color: "text-blue-400" },
    { label: "Total Candidates", value: stats.totalCandidates, icon: Users, change: "+12 this week", color: "text-purple-400" },
    { label: "Completed Checks", value: stats.completedChecks, icon: ShieldCheck, change: `${stats.verificationSuccessRate}% success rate`, color: "text-emerald-400" },
    { label: "Pending Checks", value: stats.pendingChecks, icon: Clock, change: "Awaiting action", color: "text-yellow-400" },
    { label: "Failed Checks", value: stats.failedChecks, icon: AlertTriangle, change: "Needs review", color: "text-red-400" },
    { label: "Wallet Balance", value: `₹${(stats.walletBalance / 1000).toFixed(0)}K`, icon: Wallet, change: "Available funds", color: "text-cyan-400" },
  ] : [];

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user?.name?.split(" ")[0] ?? "Admin"}</h1>
          <p className="text-muted-foreground text-sm mt-1">Here's what's happening with your verification platform today</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {isLoading ? Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="h-28 animate-pulse bg-muted/10 border-border/50" />
        )) : statCards.map(({ label, value, icon: Icon, change, color }) => (
          <Card key={label} className="border-border/50 overflow-hidden relative group hover:border-border transition-colors">
            <div className="absolute inset-0 bg-gradient-to-br from-white/2 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground font-medium leading-tight">{label}</p>
                <Icon className={`w-4 h-4 ${color} flex-shrink-0`} />
              </div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-muted-foreground mt-1">{change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Verification Trends — Area chart */}
        <Card className="lg:col-span-2 border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" /> Verification Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={trends ?? []} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradPrimary" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradAccent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.accent} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={CHART_COLORS.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fill: "hsl(210 20% 50%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "hsl(210 20% 50%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "hsl(220 18% 10%)", border: "1px solid hsl(220 18% 18%)", borderRadius: "8px", fontSize: "12px" }}
                  labelStyle={{ color: "hsl(210 20% 90%)" }}
                />
                <Area type="monotone" dataKey="value" name="Checks Completed" stroke={CHART_COLORS.primary} fill="url(#gradPrimary)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="secondary" name="Checks Failed" stroke={CHART_COLORS.accent} fill="url(#gradAccent)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Check Status Pie */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-primary" /> Check Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={breakdown?.filter(b => b.count > 0) ?? []}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  dataKey="count"
                  nameKey="status"
                  strokeWidth={0}
                >
                  {breakdown?.filter(b => b.count > 0).map((entry) => (
                    <Cell key={entry.status} fill={STATUS_CHART_COLORS[entry.status] ?? CHART_COLORS.gray} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "hsl(220 18% 10%)", border: "1px solid hsl(220 18% 18%)", borderRadius: "8px", fontSize: "12px" }}
                  formatter={(v: number, name: string) => [v, name.replace(/_/g, " ")]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 mt-1">
              {breakdown?.filter(b => b.count > 0).map(b => (
                <div key={b.status} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: STATUS_CHART_COLORS[b.status] ?? CHART_COLORS.gray }} />
                    <span className="text-muted-foreground capitalize">{b.status.replace(/_/g, " ")}</span>
                  </div>
                  <span className="font-medium">{b.count} <span className="text-muted-foreground">({b.percentage}%)</span></span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Monthly Revenue Bar Chart */}
        <Card className="border-border/50 lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Wallet className="w-4 h-4 text-primary" /> Revenue Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={trends ?? []} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fill: "hsl(210 20% 50%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "hsl(210 20% 50%)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}`} />
                <Tooltip
                  contentStyle={{ background: "hsl(220 18% 10%)", border: "1px solid hsl(220 18% 18%)", borderRadius: "8px", fontSize: "12px" }}
                  labelStyle={{ color: "hsl(210 20% 90%)" }}
                />
                <Bar dataKey="value" name="Completed" fill={CHART_COLORS.primary} radius={[3, 3, 0, 0]} />
                <Bar dataKey="secondary" name="Failed" fill={CHART_COLORS.accent} radius={[3, 3, 0, 0]} opacity={0.7} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" /> Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/30">
              {(activity ?? []).slice(0, 6).map((item) => {
                const Icon = ACTIVITY_ICONS[item.type] ?? Activity;
                return (
                  <div key={item.id} className="flex items-start gap-3 px-5 py-3">
                    <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{item.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{item.description}</p>
                      <p className="text-xs text-muted-foreground/60 mt-0.5">
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="px-5 py-3 border-t border-border/30">
              <Link href="/activity-logs">
                <span className="text-xs text-primary hover:text-primary/80 transition-colors cursor-pointer">View all activity →</span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Add Company", href: "/companies", icon: Building2, color: "from-blue-500/10" },
          { label: "New Candidate", href: "/candidates", icon: Users, color: "from-purple-500/10" },
          { label: "Upload Bulk", href: "/bulk-upload", icon: Activity, color: "from-emerald-500/10" },
          { label: "View Reports", href: "/reports", icon: TrendingUp, color: "from-orange-500/10" },
        ].map(({ label, href, icon: Icon, color }) => (
          <Link key={href} href={href}>
            <Card className={`border-border/50 cursor-pointer hover:border-border transition-all bg-gradient-to-br ${color} to-transparent group`}>
              <CardContent className="p-4 flex items-center gap-3">
                <Icon className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                <span className="text-sm font-medium">{label}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </AppLayout>
  );
}
