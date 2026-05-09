import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGetWallet, useRechargeWallet, useListWalletTransactions, getGetWalletQueryKey, getListWalletTransactionsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Wallet as WalletIcon, TrendingUp, TrendingDown, Plus, ArrowUpRight, ArrowDownRight, RefreshCw } from "lucide-react";

const TYPE_CONFIG: Record<string, { icon: React.ElementType; className: string; sign: string }> = {
  credit: { icon: ArrowUpRight, className: "text-emerald-400", sign: "+" },
  debit: { icon: ArrowDownRight, className: "text-red-400", sign: "-" },
  refund: { icon: RefreshCw, className: "text-blue-400", sign: "+" },
  adjustment: { icon: TrendingUp, className: "text-yellow-400", sign: "+" },
};

export default function WalletPage() {
  const { data: wallet, isLoading } = useGetWallet();
  const { data: transactions } = useListWalletTransactions();
  const recharge = useRechargeWallet();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("neft");

  const handleRecharge = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await recharge.mutateAsync({ data: { amount: parseFloat(amount), paymentMethod: method } });
      qc.invalidateQueries({ queryKey: getGetWalletQueryKey() });
      qc.invalidateQueries({ queryKey: getListWalletTransactionsQueryKey() });
      toast({ title: `₹${amount} added to wallet` });
      setOpen(false);
      setAmount("");
    } catch {
      toast({ title: "Recharge failed", variant: "destructive" });
    }
  };

  const totalCredits = transactions?.filter(t => t.type === "credit" || t.type === "refund").reduce((s, t) => s + t.amount, 0) ?? 0;
  const totalDebits = transactions?.filter(t => t.type === "debit").reduce((s, t) => s + t.amount, 0) ?? 0;

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Wallet</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage platform wallet and transactions</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-recharge" className="gap-2"><Plus className="w-4 h-4" /> Recharge Wallet</Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border/50">
            <DialogHeader><DialogTitle>Recharge Wallet</DialogTitle></DialogHeader>
            <form onSubmit={handleRecharge} className="space-y-4">
              <div className="space-y-2">
                <Label>Amount (INR)</Label>
                <Input data-testid="input-recharge-amount" type="number" min="100" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Enter amount" required />
              </div>
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <div className="grid grid-cols-3 gap-2">
                  {["neft", "upi", "rtgs"].map(m => (
                    <button key={m} type="button" onClick={() => setMethod(m)}
                      className={`px-3 py-2 rounded-lg border text-sm font-medium transition-all ${method === m ? "border-primary/50 bg-primary/10 text-primary" : "border-border/50 text-muted-foreground hover:border-border"}`}>
                      {m.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={recharge.isPending}>
                {recharge.isPending ? "Processing..." : "Add Funds"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border/50 md:col-span-1 bg-gradient-to-br from-primary/10 via-card to-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/20"><WalletIcon className="w-5 h-5 text-primary" /></div>
              <p className="text-muted-foreground text-sm">Current Balance</p>
            </div>
            {isLoading ? <div className="h-10 bg-muted/20 rounded animate-pulse" /> : (
              <p data-testid="text-wallet-balance" className="text-4xl font-bold">₹{wallet?.balance.toLocaleString("en-IN")}</p>
            )}
            <p className="text-xs text-muted-foreground mt-2">{wallet?.currency} · Last updated {wallet ? new Date(wallet.lastUpdated).toLocaleString() : ""}</p>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-500/10"><TrendingUp className="w-6 h-6 text-emerald-400" /></div>
            <div>
              <p className="text-muted-foreground text-sm">Total Credits</p>
              <p className="text-2xl font-bold text-emerald-400">₹{totalCredits.toLocaleString("en-IN")}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-red-500/10"><TrendingDown className="w-6 h-6 text-red-400" /></div>
            <div>
              <p className="text-muted-foreground text-sm">Total Debits</p>
              <p className="text-2xl font-bold text-red-400">₹{totalDebits.toLocaleString("en-IN")}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50">
        <CardHeader><CardTitle className="text-base">Transaction History</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="text-muted-foreground">Type</TableHead>
                <TableHead className="text-muted-foreground">Description</TableHead>
                <TableHead className="text-muted-foreground">Amount</TableHead>
                <TableHead className="text-muted-foreground">Balance After</TableHead>
                <TableHead className="text-muted-foreground">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions?.map(t => {
                const cfg = TYPE_CONFIG[t.type] ?? TYPE_CONFIG.credit;
                const Icon = cfg.icon;
                return (
                  <TableRow key={t.id} data-testid={`row-wallet-txn-${t.id}`} className="border-border/50 hover:bg-white/2">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Icon className={`w-4 h-4 ${cfg.className}`} />
                        <span className="text-sm capitalize">{t.type}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{t.description}</TableCell>
                    <TableCell className={`font-semibold ${cfg.className}`}>{cfg.sign}₹{t.amount.toLocaleString("en-IN")}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">₹{(t.balanceAfter ?? 0).toLocaleString("en-IN")}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{new Date(t.createdAt).toLocaleString()}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
