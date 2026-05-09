import { AppLayout } from "@/components/layout/AppLayout";
import { useListReports, useGetRevenueReport } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { FileBarChart, Download, FileText, CheckCircle2 } from "lucide-react";

const TYPE_ICONS: Record<string, React.ElementType> = {
  candidate: FileText,
  revenue: FileBarChart,
  invoice: FileText,
  sla: CheckCircle2,
  user_activity: FileBarChart,
};

const STATUS_CONFIG: Record<string, string> = {
  ready: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  processing: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
};

export default function ReportsPage() {
  const { data: reports, isLoading } = useListReports();
  const { data: revenueData } = useGetRevenueReport();

  return (
    <AppLayout>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports & Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">Generate and download platform reports</p>
      </div>

      {/* Revenue Chart */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileBarChart className="w-4 h-4 text-primary" /> Monthly Revenue Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={revenueData ?? []} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: "hsl(210 20% 60%)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(210 20% 60%)", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
              <Tooltip
                contentStyle={{ background: "hsl(220 18% 10%)", border: "1px solid hsl(220 18% 15%)", borderRadius: "8px", fontSize: "12px" }}
                labelStyle={{ color: "hsl(210 20% 95%)" }}
                formatter={(v: number) => [`₹${v.toLocaleString("en-IN")}`, ""]}
              />
              <Bar dataKey="value" name="Revenue" fill="hsl(220 90% 60%)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="secondary" name="Expenses" fill="hsl(250 80% 65%)" radius={[4, 4, 0, 0]} opacity={0.7} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Reports List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-32 bg-muted/20 rounded-xl animate-pulse" />
        )) : reports?.map(report => {
          const Icon = TYPE_ICONS[report.type] ?? FileBarChart;
          return (
            <Card key={report.id} data-testid={`card-report-${report.id}`} className="border-border/50 hover:border-border transition-colors">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="p-2.5 rounded-lg bg-primary/10 flex-shrink-0">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${STATUS_CONFIG[report.status] ?? ""}`}>
                    {report.status}
                  </span>
                </div>
                <p className="font-medium text-sm mt-3 line-clamp-2">{report.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{new Date(report.generatedAt).toLocaleDateString()}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 w-full gap-2 text-xs border-border/50"
                  disabled={report.status !== "ready"}
                  data-testid={`button-download-report-${report.id}`}
                >
                  <Download className="w-3 h-3" />
                  {report.status === "ready" ? "Download" : "Processing..."}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </AppLayout>
  );
}
