import { useState, useRef, useCallback } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useUpdateUser } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Sun, Moon, User, Mail, Shield, Building2, Calendar,
  Pencil, Check, X, Lock, Eye, EyeOff, Camera, Upload, Loader2,
} from "lucide-react";

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  org_admin: "Org Admin",
  hr_manager: "HR Manager",
  verification_exec: "Verification Exec",
  finance: "Finance",
  candidate: "Candidate",
};

const ROLE_COLORS: Record<string, string> = {
  super_admin: "bg-primary/20 text-primary border-primary/30",
  org_admin: "bg-accent/20 text-accent border-accent/30",
  hr_manager: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  verification_exec: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  finance: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  candidate: "bg-muted text-muted-foreground border-border",
};

function useAvatarUpload(onSuccess: (objectPath: string) => void) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const uploadFile = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) {
      throw new Error("Please select an image file");
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Image must be under 5 MB");
    }

    setIsUploading(true);
    setProgress(10);

    try {
      const urlRes = await fetch("/api/storage/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type }),
      });
      if (!urlRes.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await urlRes.json();

      setProgress(40);

      const putRes = await fetch(uploadURL, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });
      if (!putRes.ok) throw new Error("Failed to upload to storage");

      setProgress(100);
      onSuccess(objectPath);
    } finally {
      setIsUploading(false);
      setProgress(0);
    }
  }, [onSuccess]);

  return { uploadFile, isUploading, progress };
}

function AvatarCard({ user, onAvatarChange }: {
  user: ReturnType<typeof useAuth>["user"];
  onAvatarChange: (file: File) => Promise<void>;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const initials = user?.name
    ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "??";

  const avatarSrc = preview ?? (user?.avatarUrl ? `/api/storage${user.avatarUrl}` : null);

  const handleFile = async (file: File) => {
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    try {
      await onAvatarChange(file);
    } catch {
      setPreview(null);
      URL.revokeObjectURL(objectUrl);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={`relative group cursor-pointer rounded-full transition-all ${isDragging ? "scale-105 ring-4 ring-primary/50" : ""}`}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt="Profile"
            className="w-24 h-24 rounded-full object-cover shadow-lg shadow-primary/20 border-2 border-primary/30"
          />
        ) : (
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-primary/25">
            {initials}
          </div>
        )}
        <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <Camera className="w-6 h-6 text-white" />
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleInputChange}
      />

      <button
        onClick={() => fileInputRef.current?.click()}
        className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors font-medium"
      >
        <Upload className="w-3 h-3" />
        Change photo
      </button>
      <p className="text-xs text-muted-foreground text-center">
        Click or drag an image onto the avatar.<br />JPG, PNG, GIF up to 5 MB.
      </p>
    </div>
  );
}

function EditableField({
  icon: Icon, label, value, onSave, type = "text",
}: {
  icon: React.ElementType; label: string; value: string;
  onSave: (val: string) => Promise<void>; type?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (draft.trim() === value) { setEditing(false); return; }
    setLoading(true);
    try { await onSave(draft.trim()); setEditing(false); } finally { setLoading(false); }
  };

  const handleCancel = () => { setDraft(value); setEditing(false); };

  return (
    <div className="flex items-center gap-4 py-3 group">
      <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">{label}</p>
        {editing ? (
          <div className="flex items-center gap-2">
            <Input
              type={type} value={draft} onChange={e => setDraft(e.target.value)}
              className="h-8 text-sm bg-background/50" autoFocus
              onKeyDown={e => { if (e.key === "Enter") handleSave(); if (e.key === "Escape") handleCancel(); }}
            />
            <Button size="icon" variant="ghost" className="h-8 w-8 text-emerald-500 hover:text-emerald-400" onClick={handleSave} disabled={loading}>
              <Check className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive/80" onClick={handleCancel} disabled={loading}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <p className="text-sm font-medium text-foreground truncate">{value || "—"}</p>
        )}
      </div>
      {!editing && (
        <button
          onClick={() => { setDraft(value); setEditing(true); }}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

function ReadOnlyField({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 py-3">
      <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{label}</p>
        <p className="text-sm font-medium text-foreground truncate">{value}</p>
      </div>
    </div>
  );
}

function ChangePasswordCard({ userId }: { userId: number }) {
  const updateUserMutation = useUpdateUser();
  const { toast } = useToast();
  const [form, setForm] = useState({ current: "", newPw: "", confirm: "" });
  const [show, setShow] = useState({ current: false, newPw: false, confirm: false });
  const [loading, setLoading] = useState(false);

  const toggle = (field: keyof typeof show) => setShow(prev => ({ ...prev, [field]: !prev[field] }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.newPw !== form.confirm) { toast({ title: "Passwords don't match", variant: "destructive" }); return; }
    if (form.newPw.length < 6) { toast({ title: "Password must be at least 6 characters", variant: "destructive" }); return; }
    setLoading(true);
    try {
      await updateUserMutation.mutateAsync({ id: userId, data: { password: form.newPw } });
      toast({ title: "Password updated successfully" });
      setForm({ current: "", newPw: "", confirm: "" });
    } catch {
      toast({ title: "Failed to update password", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="md:col-span-3 border-card-border bg-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Lock className="w-4 h-4 text-primary" />
          Change Password
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(["current", "newPw", "confirm"] as const).map((field) => {
            const labels = { current: "Current Password", newPw: "New Password", confirm: "Confirm New Password" };
            return (
              <div key={field} className="space-y-1.5">
                <Label className="text-xs text-muted-foreground uppercase tracking-wide font-medium">{labels[field]}</Label>
                <div className="relative">
                  <Input
                    type={show[field] ? "text" : "password"} value={form[field]}
                    onChange={e => setForm(prev => ({ ...prev, [field]: e.target.value }))}
                    className="pr-10 bg-background/50 h-9 text-sm" placeholder="••••••••"
                  />
                  <button type="button" onClick={() => toggle(field)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {show[field] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
          <div className="md:col-span-3 flex justify-end pt-1">
            <Button type="submit" disabled={loading || !form.newPw || !form.confirm} size="sm" className="px-6">
              {loading ? "Updating…" : "Update Password"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const updateUserMutation = useUpdateUser();
  const { toast } = useToast();
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "—";

  const handleAvatarUpload = async (file: File) => {
    if (!user) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Please select an image file", variant: "destructive" });
      throw new Error("Not an image");
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Image must be under 5 MB", variant: "destructive" });
      throw new Error("Too large");
    }

    setIsUploadingAvatar(true);
    setUploadProgress(10);

    try {
      const urlRes = await fetch("/api/storage/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type }),
      });
      if (!urlRes.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await urlRes.json();

      setUploadProgress(40);

      const putRes = await fetch(uploadURL, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });
      if (!putRes.ok) throw new Error("Failed to upload image");

      setUploadProgress(80);

      await updateUserMutation.mutateAsync({ id: user.id, data: { avatarUrl: objectPath } });
      updateUser({ avatarUrl: objectPath });

      setUploadProgress(100);
      toast({ title: "Profile photo updated" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      toast({ title: msg, variant: "destructive" });
      throw err;
    } finally {
      setIsUploadingAvatar(false);
      setUploadProgress(0);
    }
  };

  const handleSaveName = async (name: string) => {
    if (!user) return;
    await updateUserMutation.mutateAsync({ id: user.id, data: { name } });
    updateUser({ name });
    toast({ title: "Name updated" });
  };

  const handleSaveEmail = async (email: string) => {
    if (!user) return;
    await updateUserMutation.mutateAsync({ id: user.id, data: { email } });
    updateUser({ email });
    toast({ title: "Email updated" });
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your account and preferences</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Avatar card */}
        <Card className="md:col-span-1 border-card-border bg-card">
          <CardContent className="pt-8 pb-6 flex flex-col items-center text-center gap-4">
            <AvatarCard user={user} onAvatarChange={handleAvatarUpload} />

            {isUploadingAvatar && (
              <div className="w-full space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Uploading…
                </div>
                <Progress value={uploadProgress} className="h-1.5" />
              </div>
            )}

            <div>
              <h2 className="text-lg font-semibold">{user?.name ?? "—"}</h2>
              <p className="text-sm text-muted-foreground">{user?.email ?? "—"}</p>
            </div>
            {user?.role && (
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${ROLE_COLORS[user.role] ?? ROLE_COLORS.candidate}`}>
                {ROLE_LABELS[user.role] ?? user.role}
              </span>
            )}
          </CardContent>
        </Card>

        {/* Editable details */}
        <Card className="md:col-span-2 border-card-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Account Details</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            <EditableField icon={User} label="Full Name" value={user?.name ?? ""} onSave={handleSaveName} />
            <EditableField icon={Mail} label="Email Address" value={user?.email ?? ""} onSave={handleSaveEmail} type="email" />
            <ReadOnlyField icon={Shield} label="Role" value={ROLE_LABELS[user?.role ?? ""] ?? user?.role ?? "—"} />
            <ReadOnlyField icon={Building2} label="Company ID" value={user?.companyId != null ? `#${user.companyId}` : "—"} />
            <ReadOnlyField icon={Calendar} label="Member Since" value={joinedDate} />
          </CardContent>
        </Card>

        {/* Password change */}
        {user && <ChangePasswordCard userId={user.id} />}

        {/* Appearance */}
        <Card className="md:col-span-3 border-card-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Appearance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                {theme === "dark" ? (
                  <Moon className="w-5 h-5 text-primary" />
                ) : (
                  <Sun className="w-5 h-5 text-yellow-500" />
                )}
                <div>
                  <Label className="text-sm font-medium">
                    {theme === "dark" ? "Dark Mode" : "Light Mode"}
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {theme === "dark" ? "Currently using the dark futuristic theme" : "Currently using the light clean theme"}
                  </p>
                </div>
              </div>
              <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} />
            </div>
            <Separator className="my-4" />
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">Color Scheme</p>
                <p className="text-xs text-muted-foreground mt-0.5">Blue / Violet accent gradients</p>
              </div>
              <div className="flex gap-2">
                <div className="w-5 h-5 rounded-full bg-blue-500 border-2 border-primary shadow shadow-blue-500/30" />
                <div className="w-5 h-5 rounded-full bg-violet-500 border-2 border-transparent" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
