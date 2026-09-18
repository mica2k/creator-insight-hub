import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

/** Indique si l'utilisateur est rattaché à au moins une marque. */
export function useClientAccess() {
  const { user, loading: authLoading } = useAuth();
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    if (authLoading) return;
    if (!user) {
      setHasAccess(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase
      .from("user_clients")
      .select("id")
      .eq("user_id", user.id)
      .limit(1)
      .then(({ data }) => {
        if (cancelled) return;
        setHasAccess((data?.length ?? 0) > 0);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  return { hasAccess, loading: loading || authLoading };
}
