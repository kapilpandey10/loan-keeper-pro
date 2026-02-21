import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LoansProvider } from "@/hooks/use-loans";
import Home from "@/pages/Home";
import LoanDetails from "@/pages/LoanDetails";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/loan/:id" component={LoanDetails} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LoansProvider>
          <Router />
          <Toaster />
        </LoansProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
