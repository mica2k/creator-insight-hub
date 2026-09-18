import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { JackLogo } from "@/components/jack/JackLogo";
import { Button } from "@/components/ui/button";

export default function InvitePage() {
  const { token } = useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const ran = useRef(false);
  const [state, setState] = useState<"working" | "done" | "error">("working");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (loading || !user || !token || ran.current) return;
    ran.current = true;
    (async () => {
      const { data, error } = await supabase.rpc("accept_invitation", { _token: token });
      if (error) {
        setState("error");
        setMessage(error.message);
        return;
      }
      const row = Array.isArray(data) ? data[0] : null;
      setState("done");
      setMessage(row?.client_name ? `Accès accordé à ${row.client_name}.` : "Invitation acceptée.");
      setTimeout(() => navigate("/portal", { replace: true }), 1500);
    })();
  }, [loading, user, token, navigate]);

  if (!loading && !user) {
    return <Navigate to="/login" state={{ from: `/invite/${token}` }} replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm text-center">
        <JackLogo size={42} className="mb-5 mx-auto" />
        <h1 className="font-serif text-2xl text-foreground">Invitation StreamBox</h1>
        {state === "working" && (
          <p className="mt-3 text-sm text-muted-foreground flex items-center justify-center gap-2">
            <Loader2 className="animate-spin" size={15} /> Validation de votre invitation…
          </p>
        )}
        {state === "done" && <p className="mt-3 text-sm text-foreground">{message}</p>}
        {state === "error" && (
          <div className="mt-3 space-y-4">
            <p className="text-sm text-destructive">{message}</p>
            <Button variant="outline" onClick={() => navigate("/portal")}>Aller au portail</Button>
          </div>
        )}
      </div>
    </div>
  );
}
