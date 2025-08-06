import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/pages/dashboard";
import ContentAnalysis from "@/pages/content-analysis";
import FactCheck from "@/pages/fact-check";
import MultiLanguage from "@/pages/multi-language";
import Upload from "@/pages/upload";
import Queue from "@/pages/queue";
import History from "@/pages/history";
import AIModels from "@/pages/ai-models";
import Settings from "@/pages/settings";
import Team from "@/pages/team";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/content-analysis" component={ContentAnalysis} />
      <Route path="/fact-check" component={FactCheck} />
      <Route path="/multi-language" component={MultiLanguage} />
      <Route path="/upload" component={Upload} />
      <Route path="/queue" component={Queue} />
      <Route path="/history" component={History} />
      <Route path="/ai-models" component={AIModels} />
      <Route path="/settings" component={Settings} />
      <Route path="/team" component={Team} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="dark">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
