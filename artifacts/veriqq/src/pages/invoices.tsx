import { AppLayout } from "@/components/layout/AppLayout";
import { useListInvoices } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

const STATUS_CONFIG: Record<string, string> = {
  draft: "bg-gray-500/15 text-gray-400 border-gray-500/30",
  sent: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  paid: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  overdue: "bg-red-500/15 text-red-400 border-red-500/30",
  cancelled: "bg-gray-500/15 text-gray-400 border-gray-500/30",
};

export default function InvoicesPage() {
  const { data: invoices, isLoading } = useListInvoices();
  const totalRevenue = invoices?.filter(i => i.status === "paid").reduce((s, i) => s + i.totalAmount, 0) ?? 0;
  const pending = invoices?.filter(i => i.status === "sent" || i.status === "overdue").length ?? 0;

  return (
    <AppLayout>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Invoices</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage billing and invoice generation</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-5">
            <p className="text-muted-foreground text-sm">Total Revenue</p>
            <p className="text-2xl font-bold mt-1">₹{totalRevenue.toLocaleString("en-IN")}</p>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-5">
            <p className="text-muted-foreground text-sm">Total Invoices</p>
            <p className="text-2xl font-bold mt-1">{invoices?.length ?? 0}</p>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-5">
            <p className="text-muted-foreground text-sm">Pending Collection</p>
            <p className="text-2xl font-bold mt-1 text-yellow-400">{pending}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><FileText className="w-4 h-4 text-primary" /> All Invoices</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="text-muted-foreground">Invoice #</TableHead>
                <TableHead className="text-muted-foreground">Company</TableHead>
                <TableHead className="text-muted-foreground">Checks</TableHead>
                <TableHead className="text-muted-foreground">Subtotal</TableHead>
                <TableHead className="text-muted-foreground">Tax</TableHead>
                <TableHead className="text-muted-foreground">Total</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground">Due</TableHead>
                <TableHead className="text-muted-foreground w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-border/50"><TableCell colSpan={9}><div className="h-4 bg-muted/20 rounded animate-pulse" /></TableCell></TableRow>
              )) : invoices?.map(inv => (
                <TableRow key={inv.id} data-testid={`row-invoice-${inv.id}`} className="border-border/50 hover:bg-white/2">
                  <TableCell className="font-mono text-xs font-semibold text-primary">{inv.invoiceNumber}</TableCell>
                  <TableCell className="font-medium">{inv.companyName}</TableCell>
                  <TableCell className="text-muted-foreground">{inv.checkCount}</TableCell>
                  <TableCell className="text-muted-foreground">₹{inv.subtotal.toLocaleString("en-IN")}</TableCell>
                  <TableCell className="text-muted-foreground">₹{inv.tax.toLocaleString("en-IN")}</TableCell>
                  <TableCell className="font-bold">₹{inv.totalAmount.toLocaleString("en-IN")}</TableCell>
                  <TableCell><span className={`text-xs px-2 py-1 rounded-full border font-medium ${STATUS_CONFIG[inv.status] ?? ""}`}>{inv.status}</span></TableCell>
                  <TableCell className="text-muted-foreground text-sm">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "—"}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground" data-testid={`button-download-invoice-${inv.id}`}>
                      <Download className="w-3.5 h-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
