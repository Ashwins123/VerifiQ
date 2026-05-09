import { AppLayout } from "@/components/layout/AppLayout";
import { useListActivityLogs } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Activity } from "lucide-react";

const MODULE_COLORS: Record<string, string> = {
  Authentication: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  Candidates: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  Checks: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  Invoices: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  Companies: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  Wallet: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  "Bulk Upload": "bg-red-500/15 text-red-400 border-red-500/30",
};

export default function ActivityLogsPage() {
  const { data: logs, isLoading } = useListActivityLogs();

  return (
    <AppLayout>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Activity Logs</h1>
        <p className="text-muted-foreground text-sm mt-1">Audit trail of all platform activity</p>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" /> Audit Trail
            <span className="ml-auto text-xs text-muted-foreground font-normal">{logs?.length ?? 0} entries</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="text-muted-foreground">User</TableHead>
                <TableHead className="text-muted-foreground">Action</TableHead>
                <TableHead className="text-muted-foreground">Module</TableHead>
                <TableHead className="text-muted-foreground">IP Address</TableHead>
                <TableHead className="text-muted-foreground">Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 8 }).map((_, i) => (
                <TableRow key={i} className="border-border/50">
                  <TableCell colSpan={5}><div className="h-4 bg-muted/20 rounded animate-pulse" /></TableCell>
                </TableRow>
              )) : logs?.map(log => (
                <TableRow key={log.id} data-testid={`row-log-${log.id}`} className="border-border/50 hover:bg-white/2">
                  <TableCell className="font-medium text-sm">{log.userName}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{log.action}</TableCell>
                  <TableCell>
                    <span className={`text-xs px-2 py-1 rounded-full border font-medium ${MODULE_COLORS[log.module] ?? "bg-gray-500/15 text-gray-400 border-gray-500/30"}`}>
                      {log.module}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{log.ipAddress}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{new Date(log.createdAt).toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
