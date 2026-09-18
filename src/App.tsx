import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import NotFound from "./pages/NotFound";
import ChatHub from "./pages/ChatHub";
import ConnectionsPage from "./pages/ConnectionsPage";
import AdminBrandsPage from "./pages/AdminBrandsPage";
import AdminAccountsPage from "./pages/AdminAccountsPage";
import AdminCreateAccountPage from "./pages/AdminCreateAccountPage";
import AdminAccountBrandsPage from "./pages/AdminAccountBrandsPage";
import InvitePage from "./pages/InvitePage";
import LoginPage from "./pages/LoginPage";
import ActivatePage from "./pages/ActivatePage";
import AdminAccessKeysPage from "./pages/AdminAccessKeysPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import PortalOverview from "./pages/portal/PortalOverview";
import PortalEpisodes from "./pages/portal/PortalEpisodes";
import PortalGuests from "./pages/portal/PortalGuests";
import PortalClips from "./pages/portal/PortalClips";
import PortalListening from "./pages/portal/PortalListening";
import PortalContent from "./pages/portal/PortalContent";
import PortalReports from "./pages/portal/PortalReports";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AdminRoute } from "./components/AdminRoute";

const queryClient = new QueryClient();

const P = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute>{children}</ProtectedRoute>
);

const A = ({ children }: { children: React.ReactNode }) => (
  <AdminRoute>{children}</AdminRoute>
);

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
    <Route path="/activate" element={<ActivatePage />} />
    <Route path="/" element={<P><ChatHub /></P>} />
    <Route path="/c/:id" element={<P><ChatHub /></P>} />
    <Route path="/portal" element={<P><PortalOverview /></P>} />
    <Route path="/portal/episodes" element={<P><PortalEpisodes /></P>} />
    <Route path="/portal/guests" element={<P><PortalGuests /></P>} />
    <Route path="/portal/clips" element={<P><PortalClips /></P>} />
    <Route path="/portal/listening" element={<P><PortalListening /></P>} />
    <Route path="/portal/social" element={<P><PortalContent /></P>} />
    <Route path="/portal/content" element={<Navigate to="/portal/social" replace />} />
    <Route path="/portal/reports" element={<P><PortalReports /></P>} />
    <Route path="/dashboard" element={<Navigate to="/portal" replace />} />
    <Route path="/views" element={<Navigate to="/portal" replace />} />
    <Route path="/connections" element={<A><ConnectionsPage /></A>} />
    <Route path="/admin/brands" element={<A><AdminBrandsPage /></A>} />
    <Route path="/admin/accounts" element={<A><AdminAccountsPage /></A>} />
    <Route path="/admin/keys" element={<A><AdminAccessKeysPage /></A>} />
    <Route path="/streambox-console" element={<Navigate to="/admin/brands" replace />} />
    <Route path="/admin/accounts/new" element={<A><AdminCreateAccountPage /></A>} />
    <Route path="/admin/accounts/:userId" element={<A><AdminAccountBrandsPage /></A>} />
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
