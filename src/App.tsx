import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AppLayout } from "./components/AppLayout";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import ThesisGenerator from "./pages/ThesisGenerator";
import ThesisScorer from "./pages/ThesisScorer";
import ThesisEditor from "./pages/ThesisEditor";
import Drafts from "./pages/Drafts";
import Documents from "./pages/Documents";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Auth />} />
            <Route path="/auth" element={<Auth />} />

            {/* User Dashboard Routes */}
            <Route path="/dashboard" element={<AppLayout><Dashboard /></AppLayout>} />
            <Route path="/dashboard/generator" element={<AppLayout><ThesisGenerator /></AppLayout>} />
            <Route path="/dashboard/drafts" element={<AppLayout><Drafts /></AppLayout>} />
            <Route path="/dashboard/documents" element={<AppLayout><Documents /></AppLayout>} />
            <Route path="/dashboard/scorer" element={<AppLayout><ThesisScorer /></AppLayout>} />
            <Route path="/dashboard/profile" element={<AppLayout><Profile /></AppLayout>} />

            {/* Editor - Standalone Tool */}
            <Route path="/editor" element={<ThesisEditor />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
