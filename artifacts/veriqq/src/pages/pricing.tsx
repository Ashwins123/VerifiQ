import { AppLayout } from "@/components/layout/AppLayout";
import { useListPricingPlans, useListCheckTypes } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Zap } from "lucide-react";

const PLAN_GRADIENTS: Record<string, string> = {
  Basic: "from-gray-500/10 to-transparent",
  Standard: "from-blue-500/10 to-transparent",
  Premium: "from-purple-500/10 to-transparent",
  Enterprise: "from-amber-500/10 to-transparent",
};

const PLAN_BADGES: Record<string, string> = {
  Premium: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  Enterprise: "bg-amber-500/15 text-amber-400 border-amber-500/30",
};

export default function PricingPage() {
  const { data: plans, isLoading } = useListPricingPlans();
  const { data: checkTypes } = useListCheckTypes();

  return (
    <AppLayout>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pricing & Packages</h1>
        <p className="text-muted-foreground text-sm mt-1">Flexible plans for every organization size</p>
      </div>

      {/* Pricing Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-80 bg-muted/20 rounded-xl animate-pulse" />
        )) : plans?.map(plan => {
          const gradient = PLAN_GRADIENTS[plan.name] ?? "from-gray-500/10 to-transparent";
          const badge = PLAN_BADGES[plan.name];
          const isPopular = plan.name === "Premium";
          return (
            <Card key={plan.id} data-testid={`card-plan-${plan.id}`} className={`border-border/50 relative overflow-hidden ${isPopular ? "border-primary/30 ring-1 ring-primary/20" : ""}`}>
              <div className={`absolute inset-0 bg-gradient-to-b ${gradient} pointer-events-none`} />
              {isPopular && (
                <div className="absolute top-0 right-0">
                  <span className="bg-primary text-xs text-white px-3 py-1 rounded-bl-lg font-medium">Popular</span>
                </div>
              )}
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-lg">{plan.name}</CardTitle>
                  {badge && <span className={`text-xs px-2 py-0.5 rounded-full border ${badge}`}>Enterprise</span>}
                </div>
                {plan.description && <p className="text-xs text-muted-foreground">{plan.description}</p>}
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <span className="text-3xl font-bold">₹{(plan.price / 1000).toFixed(0)}K</span>
                  <span className="text-muted-foreground text-sm">/month</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  <span className="text-foreground font-semibold">{plan.checkCount}</span> checks included
                </p>
                <div className="space-y-2">
                  {(plan.features ?? []).map((f, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      <span className="text-muted-foreground">{f}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Check-wise Pricing */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" /> Check-wise Pricing
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {checkTypes?.map(ct => (
              <div key={ct.id} className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/30">
                <div>
                  <p className="text-sm font-medium">{ct.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{ct.category}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-sm">₹{(ct.basePrice * (1 + ct.taxPercent / 100)).toFixed(0)}</p>
                  <p className="text-xs text-muted-foreground">{ct.slaHours}h SLA</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
