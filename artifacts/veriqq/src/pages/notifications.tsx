import { AppLayout } from "@/components/layout/AppLayout";
import { useListNotifications, useMarkNotificationRead, useMarkAllNotificationsRead, getListNotificationsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Bell, CheckCheck, Info, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const TYPE_CONFIG: Record<string, { icon: React.ElementType; className: string; bg: string }> = {
  info: { icon: Info, className: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  warning: { icon: AlertTriangle, className: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20" },
  success: { icon: CheckCircle2, className: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
  error: { icon: XCircle, className: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
};

export default function NotificationsPage() {
  const { data: notifications, isLoading } = useListNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const qc = useQueryClient();
  const { toast } = useToast();

  const unread = notifications?.filter(n => !n.isRead).length ?? 0;

  const handleMarkRead = async (id: number) => {
    await markRead.mutateAsync({ id });
    qc.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
  };

  const handleMarkAllRead = async () => {
    await markAllRead.mutateAsync();
    qc.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
    toast({ title: "All notifications marked as read" });
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {unread > 0 ? `${unread} unread notification${unread > 1 ? "s" : ""}` : "All caught up"}
          </p>
        </div>
        {unread > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAllRead} className="gap-2 border-border/50" data-testid="button-mark-all-read">
            <CheckCheck className="w-4 h-4" /> Mark all read
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {isLoading ? Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-20 bg-muted/20 rounded-xl animate-pulse" />
        )) : notifications?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <Bell className="w-10 h-10 mx-auto mb-3 opacity-20" />
            <p>No notifications yet</p>
          </div>
        ) : notifications?.map(notif => {
          const cfg = TYPE_CONFIG[notif.type] ?? TYPE_CONFIG.info;
          const Icon = cfg.icon;
          return (
            <Card
              key={notif.id}
              data-testid={`card-notification-${notif.id}`}
              className={cn(
                "border-border/50 transition-all cursor-pointer hover:bg-white/2",
                !notif.isRead && "border-l-2 border-l-primary/50"
              )}
              onClick={() => !notif.isRead && handleMarkRead(notif.id)}
            >
              <CardContent className="p-4 flex items-start gap-4">
                <div className={`p-2.5 rounded-lg border flex-shrink-0 ${cfg.bg}`}>
                  <Icon className={`w-4 h-4 ${cfg.className}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={cn("font-medium text-sm", !notif.isRead && "text-foreground")}>{notif.title}</p>
                    {!notif.isRead && (
                      <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">{notif.message}</p>
                  <p className="text-xs text-muted-foreground mt-2">{new Date(notif.createdAt).toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </AppLayout>
  );
}
