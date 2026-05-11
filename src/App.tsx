import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import AgencyOverview from "./pages/AgencyOverview";
import CreatorProfile from "./pages/CreatorProfile";
import PlatformComparison from "./pages/PlatformComparison";
import TrendsPage from "./pages/TrendsPage";
import LoginPage from "./pages/LoginPage";
import NotFound from "./pages/NotFound";
import InboxPage from "./pages/InboxPage";
import SocialListeningPage from "./pages/SocialListeningPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import ReportingPage from "./pages/ReportingPage";
import RoiPage from "./pages/RoiPage";
import BenchmarkPage from "./pages/BenchmarkPage";
import LandingPage from "./pages/LandingPage";
import ChatHub from "./pages/ChatHub";
import ConnectionsPage from "./pages/ConnectionsPage";

const queryClient = new QueryClient();

const Spinner = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

const AppRoutes = () => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  return (
    <Routes>
      <Route path="/" element={user ? <ChatHub /> : <LandingPage />} />
      <Route path="/c/:id" element={<ProtectedRoute><ChatHub /></ProtectedRoute>} />
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/dashboard" element={<Navigate to="/views" replace />} />
      <Route path="/views" element={<ProtectedRoute><AgencyOverview /></ProtectedRoute>} />
      <Route path="/creator/:id" element={<ProtectedRoute><CreatorProfile /></ProtectedRoute>} />
      <Route path="/comparison" element={<ProtectedRoute><PlatformComparison /></ProtectedRoute>} />
      <Route path="/inbox" element={<ProtectedRoute><InboxPage /></ProtectedRoute>} />
      <Route path="/listening" element={<ProtectedRoute><SocialListeningPage /></ProtectedRoute>} />
      <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
      <Route path="/roi" element={<ProtectedRoute><RoiPage /></ProtectedRoute>} />
      <Route path="/benchmark" element={<ProtectedRoute><BenchmarkPage /></ProtectedRoute>} />
      <Route path="/reporting" element={<ProtectedRoute><ReportingPage /></ProtectedRoute>} />
      <Route path="/trends" element={<ProtectedRoute><TrendsPage /></ProtectedRoute>} />
      <Route path="/connections" element={<ProtectedRoute><ConnectionsPage /></ProtectedRoute>} />
      <Route path="/settings" element={<Navigate to="/connections" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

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