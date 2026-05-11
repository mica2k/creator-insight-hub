import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AgencyOverview from "./pages/AgencyOverview";
import CreatorProfile from "./pages/CreatorProfile";
import PlatformComparison from "./pages/PlatformComparison";
import TrendsPage from "./pages/TrendsPage";
import NotFound from "./pages/NotFound";
import InboxPage from "./pages/InboxPage";
import SocialListeningPage from "./pages/SocialListeningPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import ReportingPage from "./pages/ReportingPage";
import RoiPage from "./pages/RoiPage";
import BenchmarkPage from "./pages/BenchmarkPage";
import ChatHub from "./pages/ChatHub";
import ConnectionsPage from "./pages/ConnectionsPage";

const queryClient = new QueryClient();

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<ChatHub />} />
    <Route path="/c/:id" element={<ChatHub />} />
    <Route path="/login" element={<Navigate to="/" replace />} />
    <Route path="/dashboard" element={<Navigate to="/views" replace />} />
    <Route path="/views" element={<AgencyOverview />} />
    <Route path="/creator/:id" element={<CreatorProfile />} />
    <Route path="/comparison" element={<PlatformComparison />} />
    <Route path="/inbox" element={<InboxPage />} />
    <Route path="/listening" element={<SocialListeningPage />} />
    <Route path="/analytics" element={<AnalyticsPage />} />
    <Route path="/roi" element={<RoiPage />} />
    <Route path="/benchmark" element={<BenchmarkPage />} />
    <Route path="/reporting" element={<ReportingPage />} />
    <Route path="/trends" element={<TrendsPage />} />
    <Route path="/connections" element={<ConnectionsPage />} />
    <Route path="/settings" element={<Navigate to="/connections" replace />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;