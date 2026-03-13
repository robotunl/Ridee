import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import Home from "@/pages/Home";
import Onboarding from "@/pages/Onboarding";
import Routes from "@/pages/Routes";
import RouteDetail from "@/pages/RouteDetail";
import Ride from "@/pages/Ride";
import Records from "@/pages/Records";
import Profile from "@/pages/Profile";
import Challenges from "@/pages/Challenges";
import RideRooms from "@/pages/RideRooms";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { UserProvider } from "./contexts/UserContext";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/routes" component={Routes} />
      <Route path="/route/:id" component={RouteDetail} />
      <Route path="/ride" component={Ride} />
      <Route path="/records" component={Records} />
      <Route path="/profile" component={Profile} />
      <Route path="/challenges" component={Challenges} />
      <Route path="/rooms" component={RideRooms} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <UserProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </UserProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
