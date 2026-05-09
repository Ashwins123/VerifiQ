import { AppLayout } from "@/components/layout/AppLayout";
import { useListTransactions } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CreditCard } from "lucide-react";

const STATUS_CONFIG: Record<string, string> = {
  success: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  pending: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  failed: "bg-red-500/15 text-red-400 border-red-500/30",
  refunded: "bg-blue-500/15 text-blue-400 border-blue-500/30",
};

export default function TransactionsPage() {
  const { data: transactions, isLoading } = useListTransactions();

  const total = transactions?.filter(t => t.status === "success").reduce((s, t) => s + t.amount, 0) ?? 0;

  return (
    <AppLayout>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
        <p className="text-muted-foreground text-sm mt-1">Payment history across all companies</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-primary/10"><CreditCard className="w-5 h-5 text-primary" /></div>
            <div>
              <p className="text-muted-foreground text-sm">Total Revenue</p>
              <p className="text-2xl font-bold">₹{total.toLocaleString("en-IN")}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-5">
            <p className="text-muted-foreground text-sm">Total Transactions</p>
            <p className="text-2xl font-bold mt-1">{transactions?.length ?? 0}</p>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-5">
            <p className="text-muted-foreground text-sm">Success Rate</p>
            <p className="text-2xl font-bold mt-1 text-emerald-400">
              {transactions?.length ? Math.round(transactions.filter(t => t.status === "success").length / transactions.length * 100) : 0}%
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50">
        <CardHeader><CardTitle className="text-base">All Transactions</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="text-muted-foreground">Transaction ID</TableHead>
                <TableHead className="text-muted-foreground">Company</TableHead>
                <TableHead className="text-muted-foreground">Amount</TableHead>
                <TableHead className="text-muted-foreground">Method</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-border/50"><TableCell colSpan={6}><div className="h-4 bg-muted/20 rounded animate-pulse" /></TableCell></TableRow>
              )) : transactions?.map(t => (
                <TableRow key={t.id} data-testid={`row-transaction-${t.id}`} className="border-border/50 hover:bg-white/2">
                  <TableCell className="font-mono text-xs text-muted-foreground">{t.transactionRef}</TableCell>
                  <TableCell className="font-medium">{t.companyName}</TableCell>
                  <TableCell className="font-semibold">₹{t.amount.toLocaleString("en-IN")}</TableCell>
                  <TableCell className="text-muted-foreground capitalize">{t.paymentMethod}</TableCell>
                  <TableCell><span className={`text-xs px-2 py-1 rounded-full border font-medium ${STATUS_CONFIG[t.status] ?? ""}`}>{t.status}</span></TableCell>
                  <TableCell className="text-muted-foreground text-sm">{new Date(t.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
