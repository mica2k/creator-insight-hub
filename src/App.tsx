import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole, useUserClients } from "@/hooks/useUserRole";
import AgencyOverview from "./pages/AgencyOverview";
import CreatorProfile from "./pages/CreatorProfile";
import PlatformComparison from "./pages/PlatformComparison";
import TrendsPage from "./pages/TrendsPage";
import SettingsPage from "./pages/SettingsPage";
import LoginPage from "./pages/LoginPage";
import NotFound from "./pages/NotFound";
import InboxPage from "./pages/InboxPage";
import SocialListeningPage from "./pages/SocialListeningPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import ReportingPage from "./pages/ReportingPage";
import RoiPage from "./pages/RoiPage";
import BenchmarkPage from "./pages/BenchmarkPage";
import LandingPage from "./pages/LandingPage";
import UnlockPage from "./pages/UnlockPage";
import BookingPage from "./pages/BookingPage";
import AdminClientsPage from "./pages/admin/AdminClientsPage";
import AdminClientDetailPage from "./pages/admin/AdminClientDetailPage";
import AdminCalendarPage from "./pages/admin/AdminCalendarPage";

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

function RequireAccess({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: roleLoading } = useUserRole();
  const { hasAccess, loading: clientsLoading } = useUserClients();
  if (authLoading || roleLoading || clientsLoading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin && !hasAccess) return <Navigate to="/unlock" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading } = useUserRole();
  if (authLoading || loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

const AppRoutes = () => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/unlock" element={<ProtectedRoute><UnlockPage /></ProtectedRoute>} />
      <Route path="/dashboard" element={<RequireAccess><AgencyOverview /></RequireAccess>} />
      <Route path="/creator/:id" element={<RequireAccess><CreatorProfile /></RequireAccess>} />
      <Route path="/comparison" element={<RequireAccess><PlatformComparison /></RequireAccess>} />
      <Route path="/inbox" element={<RequireAccess><InboxPage /></RequireAccess>} />
      <Route path="/listening" element={<RequireAccess><SocialListeningPage /></RequireAccess>} />
      <Route path="/analytics" element={<RequireAccess><AnalyticsPage /></RequireAccess>} />
      <Route path="/roi" element={<RequireAccess><RoiPage /></RequireAccess>} />
      <Route path="/benchmark" element={<RequireAccess><BenchmarkPage /></RequireAccess>} />
      <Route path="/reporting" element={<RequireAccess><ReportingPage /></RequireAccess>} />
      <Route path="/trends" element={<RequireAccess><TrendsPage /></RequireAccess>} />
      <Route path="/booking" element={<RequireAccess><BookingPage /></RequireAccess>} />
      <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
      <Route path="/admin/clients" element={<RequireAdmin><AdminClientsPage /></RequireAdmin>} />
      <Route path="/admin/clients/:id" element={<RequireAdmin><AdminClientDetailPage /></RequireAdmin>} />
      <Route path="/admin/calendar" element={<RequireAdmin><AdminCalendarPage /></RequireAdmin>} />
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