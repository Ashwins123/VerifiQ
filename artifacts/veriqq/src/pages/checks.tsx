import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useListChecks, useUpdateCheck, useListCandidates, useListCheckTypes, useCreateCheck, getListChecksQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, ShieldCheck } from "lucide-react";

const STATUS_CONFIG: Record<string, { className: string }> = {
  pending: { className: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30" },
  in_progress: { className: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
  completed: { className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  failed: { className: "bg-red-500/15 text-red-400 border-red-500/30" },
  on_hold: { className: "bg-gray-500/15 text-gray-400 border-gray-500/30" },
};

const PRIORITY_CONFIG: Record<string, string> = {
  critical: "border-red-500/40 text-red-400",
  high: "border-orange-500/40 text-orange-400",
  medium: "border-yellow-500/40 text-yellow-400",
  low: "border-gray-500/40 text-gray-400",
};

export default function ChecksPage() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ candidateId: "", checkTypeId: "", priority: "medium" });
  const { data: checks, isLoading } = useListChecks({ status: statusFilter || undefined });
  const { data: candidates } = useListCandidates();
  const { data: checkTypes } = useListCheckTypes();
  const createCheck = useCreateCheck();
  const updateCheck = useUpdateCheck();
  const qc = useQueryClient();
  const { toast } = useToast();

  const filtered = checks?.filter(c =>
    c.candidateName.toLowerCase().includes(search.toLowerCase()) ||
    c.checkTypeName.toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCheck.mutateAsync({ data: { candidateId: parseInt(form.candidateId), checkTypeId: parseInt(form.checkTypeId), priority: form.priority } });
      qc.invalidateQueries({ queryKey: getListChecksQueryKey() });
      toast({ title: "Check created" });
      setOpen(false);
    } catch {
      toast({ title: "Failed to create check", variant: "destructive" });
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await updateCheck.mutateAsync({ id, data: { status } });
      qc.invalidateQueries({ queryKey: getListChecksQueryKey() });
      toast({ title: "Status updated" });
    } catch {
      toast({ title: "Failed to update", variant: "destructive" });
    }
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Verification Checks</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage and track all verification checks</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-check" className="gap-2"><Plus className="w-4 h-4" /> New Check</Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border/50">
            <DialogHeader><DialogTitle>Create Verification Check</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label>Candidate</Label>
                <Select value={form.candidateId} onValueChange={v => setForm(f => ({ ...f, candidateId: v }))}>
                  <SelectTrigger data-testid="select-candidate"><SelectValue placeholder="Select candidate" /></SelectTrigger>
                  <SelectContent>{candidates?.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Check Type</Label>
                <Select value={form.checkTypeId} onValueChange={v => setForm(f => ({ ...f, checkTypeId: v }))}>
                  <SelectTrigger data-testid="select-check-type"><SelectValue placeholder="Select check type" /></SelectTrigger>
                  <SelectContent>{checkTypes?.map(ct => <SelectItem key={ct.id} value={String(ct.id)}>{ct.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={form.priority} onValueChange={v => setForm(f => ({ ...f, priority: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={createCheck.isPending}>Create Check</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input data-testid="input-search-checks" placeholder="Search checks..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-background/50" />
            </div>
            <Select value={statusFilter || "all"} onValueChange={v => setStatusFilter(v === "all" ? "" : v)}>
              <SelectTrigger className="w-40" data-testid="select-status-filter"><SelectValue placeholder="All statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="on_hold">On Hold</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="text-muted-foreground">Candidate</TableHead>
                <TableHead className="text-muted-foreground">Check Type</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground">Priority</TableHead>
                <TableHead className="text-muted-foreground">Assigned To</TableHead>
                <TableHead className="text-muted-foreground">Created</TableHead>
                <TableHead className="text-muted-foreground w-36">Update Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-border/50"><TableCell colSpan={7}><div className="h-4 bg-muted/20 rounded animate-pulse" /></TableCell></TableRow>
              )) : filtered.map(check => (
                <TableRow key={check.id} data-testid={`row-check-${check.id}`} className="border-border/50 hover:bg-white/2">
                  <TableCell>
                    <p className="font-medium text-sm">{check.candidateName}</p>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{check.checkTypeName}</TableCell>
                  <TableCell>
                    <span className={`text-xs px-2 py-1 rounded-full border font-medium ${STATUS_CONFIG[check.status]?.className ?? ""}`}>
                      {check.status.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs capitalize ${PRIORITY_CONFIG[check.priority] ?? ""}`}>{check.priority}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{check.assignedTo ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{new Date(check.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Select value={check.status} onValueChange={v => handleStatusChange(check.id, v)}>
                      <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                        <SelectItem value="on_hold">On Hold</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
              {!isLoading && filtered.length === 0 && (
                <TableRow><TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                  <ShieldCheck className="w-8 h-8 mx-auto mb-2 opacity-30" /> No checks found
                </TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
