import { useState, useRef } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useListChecks, useUpdateCheck, useListCandidates, useListCheckTypes,
  useCreateCheck, getListChecksQueryKey,
} from "@workspace/api-client-react";
import type { VerificationCheck, CheckDocument } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Search, ShieldCheck, Upload, FileText, X, Loader2,
  Download, Eye, Paperclip, ChevronRight, User, Tag, AlertCircle,
} from "lucide-react";

const STATUS_CONFIG: Record<string, { className: string; label: string }> = {
  pending:     { className: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30", label: "Pending" },
  in_progress: { className: "bg-blue-500/15 text-blue-400 border-blue-500/30",      label: "In Progress" },
  completed:   { className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", label: "Completed" },
  failed:      { className: "bg-red-500/15 text-red-400 border-red-500/30",          label: "Failed" },
  on_hold:     { className: "bg-gray-500/15 text-gray-400 border-gray-500/30",       label: "On Hold" },
};

const PRIORITY_CONFIG: Record<string, string> = {
  critical: "border-red-500/40 text-red-400",
  high:     "border-orange-500/40 text-orange-400",
  medium:   "border-yellow-500/40 text-yellow-400",
  low:      "border-gray-500/40 text-gray-400",
};

function formatBytes(bytes?: number) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function getFileIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext ?? "")) return "🖼️";
  if (ext === "pdf") return "📄";
  if (["doc", "docx"].includes(ext ?? "")) return "📝";
  if (["xls", "xlsx"].includes(ext ?? "")) return "📊";
  return "📎";
}

interface UploadState { progress: number; name: string }

async function uploadDocToStorage(file: File, onProgress: (p: number) => void): Promise<CheckDocument> {
  onProgress(10);
  const urlRes = await fetch("/api/storage/uploads/request-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type }),
  });
  if (!urlRes.ok) throw new Error("Failed to get upload URL");
  const { uploadURL, objectPath } = await urlRes.json() as { uploadURL: string; objectPath: string };

  onProgress(40);
  const putRes = await fetch(uploadURL, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
  if (!putRes.ok) throw new Error("Upload failed");
  onProgress(100);

  return { name: file.name, objectPath, uploadedAt: new Date().toISOString(), size: file.size };
}

function DocumentList({
  documents, onRemove,
}: {
  documents: CheckDocument[];
  onRemove?: (idx: number) => void;
}) {
  if (documents.length === 0) return (
    <p className="text-xs text-muted-foreground italic">No documents attached</p>
  );
  return (
    <ul className="space-y-2">
      {documents.map((doc, i) => (
        <li key={i} className="flex items-center gap-2 p-2 rounded-md bg-muted/30 border border-border/40 group">
          <span className="text-lg shrink-0">{getFileIcon(doc.name)}</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate">{doc.name}</p>
            <p className="text-[10px] text-muted-foreground">
              {doc.size ? formatBytes(doc.size) + " · " : ""}
              {new Date(doc.uploadedAt).toLocaleDateString()}
            </p>
          </div>
          <a
            href={`/api/storage${doc.objectPath}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 rounded text-muted-foreground hover:text-primary transition-colors"
            title="View/Download"
          >
            <Download className="w-3.5 h-3.5" />
          </a>
          {onRemove && (
            <button
              onClick={() => onRemove(i)}
              className="p-1 rounded text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
              title="Remove"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

function DocUploadZone({
  onUploaded,
}: {
  onUploaded: (doc: CheckDocument) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploads, setUploads] = useState<UploadState[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const { toast } = useToast();

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files);
    for (const file of arr) {
      if (file.size > 20 * 1024 * 1024) {
        toast({ title: `${file.name} exceeds 20 MB limit`, variant: "destructive" });
        continue;
      }
      const key = { progress: 0, name: file.name };
      setUploads(u => [...u, key]);
      try {
        const doc = await uploadDocToStorage(file, (p) => {
          setUploads(u => u.map(x => x.name === file.name ? { ...x, progress: p } : x));
        });
        onUploaded(doc);
        setUploads(u => u.filter(x => x.name !== file.name));
      } catch {
        toast({ title: `Failed to upload ${file.name}`, variant: "destructive" });
        setUploads(u => u.filter(x => x.name !== file.name));
      }
    }
  };

  return (
    <div className="space-y-2">
      <div
        className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
          isDragging ? "border-primary/60 bg-primary/5" : "border-border/50 hover:border-primary/40 hover:bg-muted/20"
        }`}
        onClick={() => fileRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={e => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files); }}
      >
        <Upload className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
        <p className="text-xs text-muted-foreground">
          Click or drag files here<br />
          <span className="text-[10px]">PDF, DOC, JPG, PNG up to 20 MB each</span>
        </p>
        <input ref={fileRef} type="file" multiple className="hidden" onChange={e => handleFiles(e.target.files)} />
      </div>

      {uploads.map(u => (
        <div key={u.name} className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-3 h-3 animate-spin shrink-0" />
            <span className="truncate">{u.name}</span>
          </div>
          <Progress value={u.progress} className="h-1" />
        </div>
      ))}
    </div>
  );
}

function CreateCheckDialog() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    candidateId: "", checkTypeId: "", priority: "medium",
    assignedTo: "", notes: "",
  });
  const [documents, setDocuments] = useState<CheckDocument[]>([]);
  const { data: candidates } = useListCandidates();
  const { data: checkTypes } = useListCheckTypes();
  const createCheck = useCreateCheck();
  const qc = useQueryClient();
  const { toast } = useToast();

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.candidateId || !form.checkTypeId) {
      toast({ title: "Candidate and check type are required", variant: "destructive" });
      return;
    }
    try {
      await createCheck.mutateAsync({
        data: {
          candidateId: parseInt(form.candidateId),
          checkTypeId: parseInt(form.checkTypeId),
          priority: form.priority,
          assignedTo: form.assignedTo || undefined,
          notes: form.notes || undefined,
          documents: documents.length > 0 ? documents : undefined,
        },
      });
      qc.invalidateQueries({ queryKey: getListChecksQueryKey() });
      toast({ title: "Check created successfully" });
      setOpen(false);
      setForm({ candidateId: "", checkTypeId: "", priority: "medium", assignedTo: "", notes: "" });
      setDocuments([]);
    } catch {
      toast({ title: "Failed to create check", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2"><Plus className="w-4 h-4" /> New Check</Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border/50 max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Create Verification Check
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleCreate} className="space-y-5 pt-2">
          {/* Core fields */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                Candidate <span className="text-destructive">*</span>
              </Label>
              <Select value={form.candidateId} onValueChange={v => set("candidateId", v)}>
                <SelectTrigger className="bg-background/50">
                  <SelectValue placeholder="Select candidate…" />
                </SelectTrigger>
                <SelectContent>
                  {candidates?.map(c => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                Check Type <span className="text-destructive">*</span>
              </Label>
              <Select value={form.checkTypeId} onValueChange={v => set("checkTypeId", v)}>
                <SelectTrigger className="bg-background/50">
                  <SelectValue placeholder="Select check type…" />
                </SelectTrigger>
                <SelectContent>
                  {checkTypes?.map(ct => (
                    <SelectItem key={ct.id} value={String(ct.id)}>
                      {ct.name}
                      <span className="ml-2 text-xs text-muted-foreground capitalize">({ct.category})</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Priority</Label>
              <Select value={form.priority} onValueChange={v => set("priority", v)}>
                <SelectTrigger className="bg-background/50"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Assigned To</Label>
              <Input
                placeholder="Assignee name or email"
                value={form.assignedTo}
                onChange={e => set("assignedTo", e.target.value)}
                className="bg-background/50 h-9 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Notes</Label>
            <Textarea
              placeholder="Add any relevant notes or instructions…"
              value={form.notes}
              onChange={e => set("notes", e.target.value)}
              className="bg-background/50 text-sm resize-none min-h-[80px]"
            />
          </div>

          <Separator />

          {/* Document upload */}
          <div className="space-y-3">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide font-medium flex items-center gap-1.5">
              <Paperclip className="w-3.5 h-3.5" />
              Supporting Documents
            </Label>
            <DocUploadZone onUploaded={doc => setDocuments(d => [...d, doc])} />
            <DocumentList documents={documents} onRemove={i => setDocuments(d => d.filter((_, idx) => idx !== i))} />
          </div>

          <Button type="submit" className="w-full" disabled={createCheck.isPending}>
            {createCheck.isPending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating…</>
            ) : "Create Check"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CheckDetailSheet({
  check,
  open,
  onClose,
}: {
  check: VerificationCheck | null;
  open: boolean;
  onClose: () => void;
}) {
  const [form, setForm] = useState({ status: "", priority: "", assignedTo: "", notes: "" });
  const [documents, setDocuments] = useState<CheckDocument[]>([]);
  const [saving, setSaving] = useState(false);
  const updateCheck = useUpdateCheck();
  const qc = useQueryClient();
  const { toast } = useToast();

  // Sync form when check changes
  const prevId = useRef<number | null>(null);
  if (check && check.id !== prevId.current) {
    prevId.current = check.id;
    setForm({
      status: check.status,
      priority: check.priority,
      assignedTo: check.assignedTo ?? "",
      notes: check.notes ?? "",
    });
    setDocuments((check.documents as CheckDocument[]) ?? []);
  }

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!check) return;
    setSaving(true);
    try {
      await updateCheck.mutateAsync({
        id: check.id,
        data: {
          status: form.status,
          priority: form.priority,
          assignedTo: form.assignedTo || undefined,
          notes: form.notes || undefined,
          documents,
        },
      });
      qc.invalidateQueries({ queryKey: getListChecksQueryKey() });
      toast({ title: "Check updated" });
      onClose();
    } catch {
      toast({ title: "Failed to save", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (!check) return null;

  return (
    <Sheet open={open} onOpenChange={v => !v && onClose()}>
      <SheetContent className="w-full sm:max-w-xl bg-card border-border/50 overflow-y-auto flex flex-col gap-0 p-0">
        <SheetHeader className="px-6 py-5 border-b border-border/50">
          <SheetTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Check #{check.id} — {check.checkTypeName}
          </SheetTitle>
          <p className="text-xs text-muted-foreground mt-0.5">
            Candidate: <span className="text-foreground font-medium">{check.candidateName}</span> ·
            Created {new Date(check.createdAt).toLocaleDateString()}
          </p>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Status & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Status</Label>
              <Select value={form.status} onValueChange={v => set("status", v)}>
                <SelectTrigger className="bg-background/50"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="on_hold">On Hold</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Priority</Label>
              <Select value={form.priority} onValueChange={v => set("priority", v)}>
                <SelectTrigger className="bg-background/50"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide font-medium flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" /> Assigned To
            </Label>
            <Input
              placeholder="Assignee name or email"
              value={form.assignedTo}
              onChange={e => set("assignedTo", e.target.value)}
              className="bg-background/50 h-9 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide font-medium flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" /> Notes
            </Label>
            <Textarea
              placeholder="Add notes or findings…"
              value={form.notes}
              onChange={e => set("notes", e.target.value)}
              className="bg-background/50 text-sm resize-none min-h-[100px]"
            />
          </div>

          <Separator />

          {/* Documents */}
          <div className="space-y-3">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide font-medium flex items-center gap-1.5">
              <Paperclip className="w-3.5 h-3.5" />
              Documents
              {documents.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-semibold">
                  {documents.length}
                </span>
              )}
            </Label>
            <DocUploadZone onUploaded={doc => setDocuments(d => [...d, doc])} />
            <DocumentList
              documents={documents}
              onRemove={i => setDocuments(d => d.filter((_, idx) => idx !== i))}
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border/50 flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
          <Button onClick={handleSave} disabled={saving} className="flex-1">
            {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving…</> : "Save Changes"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function ChecksPage() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<VerificationCheck | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const { data: checks, isLoading } = useListChecks({ status: statusFilter || undefined });
  const updateCheck = useUpdateCheck();
  const qc = useQueryClient();
  const { toast } = useToast();

  const filtered = checks?.filter(c =>
    c.candidateName.toLowerCase().includes(search.toLowerCase()) ||
    c.checkTypeName.toLowerCase().includes(search.toLowerCase()) ||
    (c.assignedTo ?? "").toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await updateCheck.mutateAsync({ id, data: { status } });
      qc.invalidateQueries({ queryKey: getListChecksQueryKey() });
    } catch {
      toast({ title: "Failed to update status", variant: "destructive" });
    }
  };

  const openDetail = (check: VerificationCheck) => {
    setSelected(check);
    setSheetOpen(true);
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Verification Checks</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage and track all verification checks</p>
        </div>
        <CreateCheckDialog />
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by candidate, check type or assignee…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 bg-background/50"
              />
            </div>
            <Select value={statusFilter || "all"} onValueChange={v => setStatusFilter(v === "all" ? "" : v)}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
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
                <TableHead className="text-muted-foreground">Docs</TableHead>
                <TableHead className="text-muted-foreground">Created</TableHead>
                <TableHead className="text-muted-foreground w-36">Quick Status</TableHead>
                <TableHead className="w-8" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i} className="border-border/50">
                    <TableCell colSpan={9}>
                      <div className="h-4 bg-muted/20 rounded animate-pulse" />
                    </TableCell>
                  </TableRow>
                ))
              ) : filtered.map(check => (
                <TableRow
                  key={check.id}
                  className="border-border/50 hover:bg-white/2 cursor-pointer"
                  onClick={() => openDetail(check)}
                >
                  <TableCell>
                    <p className="font-medium text-sm">{check.candidateName}</p>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{check.checkTypeName}</span>
                  </TableCell>
                  <TableCell>
                    <span className={`text-xs px-2 py-1 rounded-full border font-medium ${STATUS_CONFIG[check.status]?.className ?? ""}`}>
                      {STATUS_CONFIG[check.status]?.label ?? check.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs capitalize ${PRIORITY_CONFIG[check.priority] ?? ""}`}>
                      {check.priority}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {check.assignedTo ?? <span className="text-xs italic opacity-50">Unassigned</span>}
                  </TableCell>
                  <TableCell>
                    {(check.documents as CheckDocument[])?.length > 0 ? (
                      <div className="flex items-center gap-1 text-xs text-primary">
                        <Paperclip className="w-3 h-3" />
                        {(check.documents as CheckDocument[]).length}
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground/40">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(check.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell onClick={e => e.stopPropagation()}>
                    <Select value={check.status} onValueChange={v => handleStatusChange(check.id, v)}>
                      <SelectTrigger className="h-7 text-xs w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                        <SelectItem value="on_hold">On Hold</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
                  </TableCell>
                </TableRow>
              ))}
              {!isLoading && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-16 text-muted-foreground">
                    <ShieldCheck className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p>No verification checks found</p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <CheckDetailSheet
        check={selected}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
      />
    </AppLayout>
  );
}
