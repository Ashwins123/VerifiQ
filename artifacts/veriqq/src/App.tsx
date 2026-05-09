import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import NotFound from "@/pages/not-found";

import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Companies from "@/pages/companies";
import UsersPage from "@/pages/users";
import CandidatesPage from "@/pages/candidates";
import CandidateDetailPage from "@/pages/candidate-detail";
import ChecksPage from "@/pages/checks";
import CheckTypesPage from "@/pages/check-types";
import PricingPage from "@/pages/pricing";
import BulkUploadPage from "@/pages/bulk-upload";
import ReportsPage from "@/pages/reports";
import InvoicesPage from "@/pages/invoices";
import WalletPage from "@/pages/wallet";
import TransactionsPage from "@/pages/transactions";
import NotificationsPage from "@/pages/notifications";
import ActivityLogsPage from "@/pages/activity-logs";
import SupportPage from "@/pages/support";
import ProfilePage from "@/pages/profile";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,
    },
  },
});

function RootRoute() {
  const { token } = useAuth();
  return <Redirect to={token ? "/dashboard" : "/login"} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={RootRoute} />
      <Route path="/login" component={Login} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/companies" component={Companies} />
      <Route path="/users" component={UsersPage} />
      <Route path="/candidates" component={CandidatesPage} />
      <Route path="/candidates/:id" component={CandidateDetailPage} />
      <Route path="/checks" component={ChecksPage} />
      <Route path="/check-types" component={CheckTypesPage} />
      <Route path="/pricing" component={PricingPage} />
      <Route path="/bulk-upload" component={BulkUploadPage} />
      <Route path="/reports" component={ReportsPage} />
      <Route path="/invoices" component={InvoicesPage} />
      <Route path="/wallet" component={WalletPage} />
      <Route path="/transactions" component={TransactionsPage} />
      <Route path="/notifications" component={NotificationsPage} />
      <Route path="/activity-logs" component={ActivityLogsPage} />
      <Route path="/support" component={SupportPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider>
          <AuthProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
          </AuthProvider>
        </ThemeProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
