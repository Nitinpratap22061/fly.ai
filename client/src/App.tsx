import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/Dashboard";
import Fleet from "@/pages/Fleet";
import Missions from "@/pages/Missions";
import MissionControl from "@/pages/MissionControl";
import Sites from "@/pages/Sites";
import Reports from "@/pages/Reports";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/drones" component={Fleet} />
      <Route path="/missions" component={Missions} />
      <Route path="/missions/new" component={Missions} /> {/* Reuse for now, dialog opens */}
      <Route path="/missions/:id" component={MissionControl} />
      <Route path="/sites" component={Sites} />
      <Route path="/reports" component={Reports} />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
