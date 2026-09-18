import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useClientAccess } from "@/hooks/useClientAccess";

const Spinner = () => (
  <div className="h-screen w-full flex items-center justify-center bg-background">
    <div className="w-6 h-6 border-2 border-foreground/30 border-t-transparent rounded-full animate-spin" />
  </div>
);

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { isAdmin, loading: roleLoading } = useUserRole();
  const { hasAccess, loading: accessLoading } = useClientAccess();
  const location = useLocation();

  if (loading) return <Spinner />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roleLoading || accessLoading) return <Spinner />;

  if (!isAdmin && !hasAccess) {
    return <Navigate to="/activate" replace />;
  }

  return <>{children}</>;
}
