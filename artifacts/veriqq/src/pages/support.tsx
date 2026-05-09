import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useListSupportTickets, useCreateSupportTicket, useUpdateSupportTicket, getListSupportTicketsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Plus, LifeBuoy } from "lucide-react";

const STATUS_CONFIG: Record<string, string> = {
  open: "bg-red-500/15 text-red-400 border-red-500/30",
  in_progress: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  resolved: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  closed: "bg-gray-500/15 text-gray-400 border-gray-500/30",
};

const PRIORITY_CONFIG: Record<string, string> = {
  critical: "border-red-500/40 text-red-400",
  high: "border-orange-500/40 text-orange-400",
  medium: "border-yellow-500/40 text-yellow-400",
  low: "border-gray-500/40 text-gray-400",
};

export default function SupportPage() {
  const { data: tickets, isLoading } = useListSupportTickets();
  const createTicket = useCreateSupportTicket();
  const updateTicket = useUpdateSupportTicket();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ subject: "", description: "", priority: "medium" });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createTicket.mutateAsync({ data: form });
      qc.invalidateQueries({ queryKey: getListSupportTicketsQueryKey() });
      toast({ title: "Ticket created" });
      setOpen(false);
      setForm({ subject: "", description: "", priority: "medium" });
    } catch {
      toast({ title: "Failed to create ticket", variant: "destructive" });
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    await updateTicket.mutateAsync({ id, data: { status } });
    qc.invalidateQueries({ queryKey: getListSupportTicketsQueryKey() });
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Support Tickets</h1>
          <p className="text-muted-foreground text-sm mt-1">Track and resolve platform issues</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-ticket" className="gap-2"><Plus className="w-4 h-4" /> New Ticket</Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border/50">
            <DialogHeader><DialogTitle>Create Support Ticket</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input data-testid="input-ticket-subject" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea data-testid="input-ticket-description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={4} required />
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
              <Button type="submit" className="w-full" disabled={createTicket.isPending}>Create Ticket</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border/50">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><LifeBuoy className="w-4 h-4 text-primary" /> All Tickets</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="text-muted-foreground">Subject</TableHead>
                <TableHead className="text-muted-foreground">Priority</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground">Created By</TableHead>
                <TableHead className="text-muted-foreground">Assigned To</TableHead>
                <TableHead className="text-muted-foreground">Created</TableHead>
                <TableHead className="text-muted-foreground w-36">Update</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i} className="border-border/50"><TableCell colSpan={7}><div className="h-4 bg-muted/20 rounded animate-pulse" /></TableCell></TableRow>
              )) : tickets?.map(ticket => (
                <TableRow key={ticket.id} data-testid={`row-ticket-${ticket.id}`} className="border-border/50 hover:bg-white/2">
                  <TableCell>
                    <p className="font-medium text-sm">{ticket.subject}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{ticket.description}</p>
                  </TableCell>
                  <TableCell>
                    <span className={`text-xs px-2 py-0.5 rounded-full border capitalize font-medium ${PRIORITY_CONFIG[ticket.priority] ?? ""}`}>{ticket.priority}</span>
                  </TableCell>
                  <TableCell>
                    <span className={`text-xs px-2 py-1 rounded-full border font-medium ${STATUS_CONFIG[ticket.status] ?? ""}`}>
                      {ticket.status.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{ticket.createdBy}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{ticket.assignedTo ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{new Date(ticket.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Select value={ticket.status} onValueChange={v => handleStatusChange(ticket.id, v)}>
                      <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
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
