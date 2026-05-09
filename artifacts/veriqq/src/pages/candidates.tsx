import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useListCandidates, useCreateCandidate, useListCompanies, getListCandidatesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, UserCheck } from "lucide-react";
import { Link } from "wouter";

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30" },
  in_progress: { label: "In Progress", className: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
  completed: { label: "Completed", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  failed: { label: "Failed", className: "bg-red-500/15 text-red-400 border-red-500/30" },
  on_hold: { label: "On Hold", className: "bg-gray-500/15 text-gray-400 border-gray-500/30" },
};

const TABS = ["all", "pending", "in_progress", "completed", "failed", "on_hold"];

export default function CandidatesPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", companyId: "", position: "" });
  const { data: candidates, isLoading } = useListCandidates({ status: activeTab === "all" ? undefined : activeTab });
  const { data: companies } = useListCompanies();
  const createCandidate = useCreateCandidate();
  const qc = useQueryClient();
  const { toast } = useToast();

  const filtered = candidates?.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    c.companyName.toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCandidate.mutateAsync({ data: { ...form, companyId: parseInt(form.companyId) } });
      qc.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
      toast({ title: "Candidate added successfully" });
      setOpen(false);
      setForm({ name: "", email: "", phone: "", companyId: "", position: "" });
    } catch {
      toast({ title: "Failed to add candidate", variant: "destructive" });
    }
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Candidates</h1>
          <p className="text-muted-foreground text-sm mt-1">Track and manage verification candidates</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-candidate" className="gap-2">
              <Plus className="w-4 h-4" /> Add Candidate
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border/50">
            <DialogHeader><DialogTitle>Add New Candidate</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input data-testid="input-candidate-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input data-testid="input-candidate-phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input data-testid="input-candidate-email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label>Company</Label>
                <Select value={form.companyId} onValueChange={v => setForm(f => ({ ...f, companyId: v }))}>
                  <SelectTrigger data-testid="select-company"><SelectValue placeholder="Select company" /></SelectTrigger>
                  <SelectContent>
                    {companies?.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Position</Label>
                <Input data-testid="input-position" value={form.position} onChange={e => setForm(f => ({ ...f, position: e.target.value }))} />
              </div>
              <Button type="submit" className="w-full" disabled={createCandidate.isPending}>
                {createCandidate.isPending ? "Adding..." : "Add Candidate"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tab filters */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map(tab => (
          <button
            key={tab}
            data-testid={`tab-${tab}`}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === tab
                ? "bg-primary/15 text-primary border border-primary/30"
                : "text-muted-foreground hover:text-foreground hover:bg-white/5 border border-transparent"
            }`}
          >
            {tab.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
          </button>
        ))}
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid="input-search-candidates"
              placeholder="Search by name, email, or company..."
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
                <TableHead className="text-muted-foreground">Candidate</TableHead>
                <TableHead className="text-muted-foreground">Company</TableHead>
                <TableHead className="text-muted-foreground">Position</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground">Progress</TableHead>
                <TableHead className="text-muted-foreground">Added</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i} className="border-border/50">
                    <TableCell colSpan={6}><div className="h-4 bg-muted/20 rounded animate-pulse" /></TableCell>
                  </TableRow>
                ))
              ) : filtered.map(candidate => {
                const progress = (candidate.checksAssigned ?? 0) > 0
                  ? Math.round(((candidate.checksCompleted ?? 0) / (candidate.checksAssigned ?? 1)) * 100) : 0;
                const sc = STATUS_CONFIG[candidate.status] ?? STATUS_CONFIG.pending;
                return (
                  <TableRow key={candidate.id} data-testid={`row-candidate-${candidate.id}`} className="border-border/50 hover:bg-white/2 cursor-pointer">
                    <TableCell>
                      <Link href={`/candidates/${candidate.id}`}>
                        <div>
                          <p className="font-medium hover:text-primary transition-colors">{candidate.name}</p>
                          <p className="text-xs text-muted-foreground">{candidate.email}</p>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{candidate.companyName}</TableCell>
                    <TableCell className="text-muted-foreground">{candidate.position ?? "—"}</TableCell>
                    <TableCell>
                      <span className={`text-xs px-2 py-1 rounded-full border font-medium ${sc.className}`}>{sc.label}</span>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 min-w-24">
                        <Progress value={progress} className="h-1.5" />
                        <p className="text-xs text-muted-foreground">{candidate.checksCompleted ?? 0}/{candidate.checksAssigned ?? 0} checks</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(candidate.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                );
              })}
              {!isLoading && filtered.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                  <UserCheck className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  No candidates found
                </TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
