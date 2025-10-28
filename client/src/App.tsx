import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import TestVideo from "./pages/TestVideo";
import AdminDashboard from "./pages/AdminDashboard";
import CreateInterview from "./pages/CreateInterview";
import InterviewLanding from "./pages/InterviewLanding";
import BusinessDashboard from "./pages/BusinessDashboard";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import QuickCreateInterview from "./pages/QuickCreateInterview";
import Settings from "./pages/Settings";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path="/test-video" component={TestVideo} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/create-interview" component={CreateInterview} />
      <Route path="/admin/quick-create" component={QuickCreateInterview} />
      <Route path="/admin/settings" component={Settings} />
      <Route path="/business/dashboard" component={BusinessDashboard} />
      <Route path="/super-admin/dashboard" component={SuperAdminDashboard} />
      <Route path="/interview/:linkId" component={InterviewLanding} />
      <Route path="/404" component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

