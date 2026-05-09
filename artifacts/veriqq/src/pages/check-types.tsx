import { AppLayout } from "@/components/layout/AppLayout";
import { useListCheckTypes } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CheckSquare, Clock, DollarSign } from "lucide-react";

const CATEGORY_COLORS: Record<string, string> = {
  identity: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  employment: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  education: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  criminal: "bg-red-500/15 text-red-400 border-red-500/30",
  address: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  financial: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
};

export default function CheckTypesPage() {
  const { data: checkTypes, isLoading } = useListCheckTypes();

  const categories = [...new Set(checkTypes?.map(ct => ct.category) ?? [])];

  return (
    <AppLayout>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Check Types</h1>
        <p className="text-muted-foreground text-sm mt-1">Available verification check catalog</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {categories.map(cat => {
          const count = checkTypes?.filter(ct => ct.category === cat).length ?? 0;
          return (
            <Card key={cat} className="border-border/50">
              <CardContent className="p-4 text-center">
                <span className={`text-xs px-2 py-1 rounded-full border font-medium ${CATEGORY_COLORS[cat] ?? ""}`}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </span>
                <p className="text-2xl font-bold mt-2">{count}</p>
                <p className="text-xs text-muted-foreground">checks</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-primary" /> All Check Types
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="text-muted-foreground">Check Name</TableHead>
                <TableHead className="text-muted-foreground">Category</TableHead>
                <TableHead className="text-muted-foreground">Base Price</TableHead>
                <TableHead className="text-muted-foreground">Tax</TableHead>
                <TableHead className="text-muted-foreground">Total</TableHead>
                <TableHead className="text-muted-foreground">SLA</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-border/50"><TableCell colSpan={7}><div className="h-4 bg-muted/20 rounded animate-pulse" /></TableCell></TableRow>
              )) : checkTypes?.map(ct => {
                const tax = ct.basePrice * (ct.taxPercent / 100);
                const total = ct.basePrice + tax;
                return (
                  <TableRow key={ct.id} data-testid={`row-check-type-${ct.id}`} className="border-border/50 hover:bg-white/2">
                    <TableCell>
                      <p className="font-medium">{ct.name}</p>
                      {ct.description && <p className="text-xs text-muted-foreground">{ct.description}</p>}
                    </TableCell>
                    <TableCell>
                      <span className={`text-xs px-2 py-1 rounded-full border font-medium ${CATEGORY_COLORS[ct.category] ?? ""}`}>
                        {ct.category.charAt(0).toUpperCase() + ct.category.slice(1)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <DollarSign className="w-3 h-3 text-muted-foreground" />
                        ₹{ct.basePrice.toFixed(2)}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{ct.taxPercent}%</TableCell>
                    <TableCell className="font-semibold text-sm">₹{total.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="w-3 h-3" />{ct.slaHours}h
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={ct.isActive ? "default" : "secondary"} className={ct.isActive ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" : ""}>
                        {ct.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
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
