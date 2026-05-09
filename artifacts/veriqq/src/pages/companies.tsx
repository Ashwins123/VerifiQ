import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useListCompanies, useCreateCompany, getListCompaniesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Building2, IndianRupee } from "lucide-react";

export default function Companies() {
  const { data: companies, isLoading } = useListCompanies();
  const createCompany = useCreateCompany();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", gstNumber: "", hrContact: "", pricingPlan: "Standard" });

  const filtered = companies?.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCompany.mutateAsync({ data: form });
      qc.invalidateQueries({ queryKey: getListCompaniesQueryKey() });
      toast({ title: "Company created successfully" });
      setOpen(false);
      setForm({ name: "", email: "", phone: "", address: "", gstNumber: "", hrContact: "", pricingPlan: "Standard" });
    } catch {
      toast({ title: "Failed to create company", variant: "destructive" });
    }
  };

  const totalBalance = companies?.reduce((s, c) => s + c.walletBalance, 0) ?? 0;
  const activeCount = companies?.filter(c => c.status === "active").length ?? 0;

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Companies</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage client organizations on the platform</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-company" className="gap-2">
              <Plus className="w-4 h-4" /> Add Company
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border/50">
            <DialogHeader><DialogTitle>Add New Company</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label>Company Name</Label>
                  <Input data-testid="input-company-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input data-testid="input-company-email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input data-testid="input-company-phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label>GST Number</Label>
                  <Input data-testid="input-company-gst" value={form.gstNumber} onChange={e => setForm(f => ({ ...f, gstNumber: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>HR Contact</Label>
                  <Input data-testid="input-company-hr" value={form.hrContact} onChange={e => setForm(f => ({ ...f, hrContact: e.target.value }))} />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Address</Label>
                  <Input data-testid="input-company-address" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={createCompany.isPending}>
                {createCompany.isPending ? "Creating..." : "Create Company"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-blue-500/10"><Building2 className="w-5 h-5 text-blue-400" /></div>
            <div><p className="text-muted-foreground text-sm">Total Companies</p><p className="text-2xl font-bold">{companies?.length ?? 0}</p></div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-500/10"><Building2 className="w-5 h-5 text-emerald-400" /></div>
            <div><p className="text-muted-foreground text-sm">Active Companies</p><p className="text-2xl font-bold">{activeCount}</p></div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-primary/10"><IndianRupee className="w-5 h-5 text-primary" /></div>
            <div><p className="text-muted-foreground text-sm">Total Wallet Balance</p><p className="text-2xl font-bold">₹{totalBalance.toLocaleString("en-IN")}</p></div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid="input-search-companies"
              placeholder="Search companies..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 bg-background/50"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="text-muted-foreground">Company</TableHead>
                <TableHead className="text-muted-foreground">HR Contact</TableHead>
                <TableHead className="text-muted-foreground">Email</TableHead>
                <TableHead className="text-muted-foreground">Plan</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground">Wallet</TableHead>
                <TableHead className="text-muted-foreground">Active Checks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-border/50">
                  <TableCell colSpan={7}><div className="h-4 bg-muted/20 rounded animate-pulse" /></TableCell>
                </TableRow>
              )) : filtered.map(company => (
                <TableRow key={company.id} data-testid={`row-company-${company.id}`} className="border-border/50 hover:bg-white/2">
                  <TableCell>
                    <div>
                      <p className="font-medium">{company.name}</p>
                      {company.gstNumber && <p className="text-xs text-muted-foreground">{company.gstNumber}</p>}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{company.hrContact ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{company.email}</TableCell>
                  <TableCell>
                    <span className="text-xs px-2 py-1 rounded-full border bg-primary/10 text-primary border-primary/20 font-medium">
                      {company.pricingPlan ?? "Standard"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={company.status === "active" ? "default" : "secondary"}
                      className={company.status === "active" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" : ""}
                    >
                      {company.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">₹{company.walletBalance.toLocaleString("en-IN")}</TableCell>
                  <TableCell>
                    <span className={`font-medium ${company.activeChecks > 0 ? "text-primary" : "text-muted-foreground"}`}>
                      {company.activeChecks}
                    </span>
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
