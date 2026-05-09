import { AppLayout } from "@/components/layout/AppLayout";
import { useGetCandidate, useListChecks, getGetCandidateQueryKey, useUpdateCandidate } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, User, Building2, Phone, Mail, Briefcase, CheckCircle2, Clock, XCircle, AlertCircle } from "lucide-react";
import { Link } from "wouter";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  in_progress: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  completed: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  failed: "bg-red-500/15 text-red-400 border-red-500/30",
  on_hold: "bg-gray-500/15 text-gray-400 border-gray-500/30",
};

const STATUS_ICONS: Record<string, React.ElementType> = {
  pending: Clock,
  in_progress: AlertCircle,
  completed: CheckCircle2,
  failed: XCircle,
  on_hold: Clock,
};

export default function CandidateDetailPage({ params }: { params: { id: string } }) {
  const id = parseInt(params.id);
  const { data: candidate, isLoading } = useGetCandidate(id, { query: { enabled: !!id, queryKey: getGetCandidateQueryKey(id) } });
  const { data: checks } = useListChecks({ candidateId: id });

  if (isLoading) {
    return (
      <AppLayout>
        <div className="space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-32 bg-muted/20 rounded-xl animate-pulse" />)}
        </div>
      </AppLayout>
    );
  }

  if (!candidate) {
    return <AppLayout><div className="text-center py-20 text-muted-foreground">Candidate not found</div></AppLayout>;
  }

  const checksAssigned = candidate.checksAssigned ?? 0;
  const checksCompleted = candidate.checksCompleted ?? 0;
  const progress = checksAssigned > 0
    ? Math.round((checksCompleted / checksAssigned) * 100) : 0;

  return (
    <AppLayout>
      <div className="flex items-center gap-4 mb-2">
        <Link href="/candidates">
          <Button variant="ghost" size="icon" data-testid="button-back" className="h-8 w-8">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-candidate-name">{candidate.name}</h1>
          <p className="text-muted-foreground text-sm">{candidate.companyName}</p>
        </div>
        <div className="ml-auto">
          <span className={`text-xs px-3 py-1.5 rounded-full border font-medium ${STATUS_COLORS[candidate.status] ?? ""}`}>
            {candidate.status.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Profile Info */}
        <div className="space-y-4">
          <Card className="border-border/50">
            <CardHeader><CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Personal Info</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                { icon: User, label: "Name", value: candidate.name },
                { icon: Mail, label: "Email", value: candidate.email },
                { icon: Phone, label: "Phone", value: candidate.phone },
                { icon: Building2, label: "Company", value: candidate.companyName },
                { icon: Briefcase, label: "Position", value: candidate.position ?? "—" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <Icon className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-sm font-medium">{value}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader><CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Verification Progress</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Overall</span>
                <span className="font-semibold">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{checksCompleted} completed</span>
                <span>{checksAssigned} total</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Checks Timeline */}
        <div className="lg:col-span-2">
          <Card className="border-border/50">
            <CardHeader><CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Verification Checks</CardTitle></CardHeader>
            <CardContent>
              {checks && checks.length > 0 ? (
                <div className="space-y-3">
                  {checks.map(check => {
                    const Icon = STATUS_ICONS[check.status] ?? Clock;
                    return (
                      <div key={check.id} data-testid={`check-item-${check.id}`} className="flex items-start gap-4 p-4 rounded-xl bg-background/50 border border-border/30">
                        <div className={`p-2 rounded-lg flex-shrink-0 ${STATUS_COLORS[check.status] ? STATUS_COLORS[check.status].replace("text-", "bg-").replace(/bg-(\w+)-500\/15/, "bg-$1-500/20") : ""}`}>
                          <Icon className={`w-4 h-4 ${STATUS_COLORS[check.status]?.split(" ")[1] ?? ""}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-medium text-sm">{check.checkTypeName}</p>
                            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ${STATUS_COLORS[check.status] ?? ""}`}>
                              {check.status.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
                            </span>
                          </div>
                          {check.assignedTo && <p className="text-xs text-muted-foreground mt-1">Assigned to: {check.assignedTo}</p>}
                          {check.notes && <p className="text-xs text-muted-foreground mt-1">{check.notes}</p>}
                          <p className="text-xs text-muted-foreground mt-1">Added {new Date(check.createdAt).toLocaleDateString()}</p>
                        </div>
                        <Badge variant="outline" className={`text-xs capitalize ${check.priority === "critical" ? "border-red-500/30 text-red-400" : check.priority === "high" ? "border-orange-500/30 text-orange-400" : ""}`}>
                          {check.priority}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <CheckCircle2 className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  No verification checks assigned yet
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
