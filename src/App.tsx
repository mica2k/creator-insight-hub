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
import AdminBrandsPage from "./pages/AdminBrandsPage";
import AdminAccountsPage from "./pages/AdminAccountsPage";
import AdminCreateAccountPage from "./pages/AdminCreateAccountPage";
import AdminAccountBrandsPage from "./pages/AdminAccountBrandsPage";
import InvitePage from "./pages/InvitePage";
import LoginPage from "./pages/LoginPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import PortalOverview from "./pages/portal/PortalOverview";
import PortalContent from "./pages/portal/PortalContent";
import PortalReports from "./pages/portal/PortalReports";
import { ProtectedRoute } from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const P = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute>{children}</ProtectedRoute>
);

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
    <Route path="/" element={<P><ChatHub /></P>} />
    <Route path="/c/:id" element={<P><ChatHub /></P>} />
    <Route path="/portal" element={<P><PortalOverview /></P>} />
    <Route path="/portal/content" element={<P><PortalContent /></P>} />
    <Route path="/portal/reports" element={<P><PortalReports /></P>} />
    <Route path="/dashboard" element={<Navigate to="/views" replace />} />
    <Route path="/views" element={<P><AgencyOverview /></P>} />
    <Route path="/creator/:id" element={<P><CreatorProfile /></P>} />
    <Route path="/comparison" element={<P><PlatformComparison /></P>} />
    <Route path="/inbox" element={<P><InboxPage /></P>} />
    <Route path="/listening" element={<P><SocialListeningPage /></P>} />
    <Route path="/analytics" element={<P><AnalyticsPage /></P>} />
    <Route path="/roi" element={<P><RoiPage /></P>} />
    <Route path="/benchmark" element={<P><BenchmarkPage /></P>} />
    <Route path="/reporting" element={<P><PortalReports /></P>} />
    <Route path="/trends" element={<P><TrendsPage /></P>} />
    <Route path="/connections" element={<P><ConnectionsPage /></P>} />
    <Route path="/admin/brands" element={<P><AdminBrandsPage /></P>} />
    <Route path="/admin/accounts" element={<P><AdminAccountsPage /></P>} />
    <Route path="/admin/accounts/new" element={<P><AdminCreateAccountPage /></P>} />
    <Route path="/admin/accounts/:userId" element={<P><AdminAccountBrandsPage /></P>} />
    <Route path="/invite/:token" element={<InvitePage />} />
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