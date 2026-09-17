import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface PortalClient {
  id: string;
  name: string;
  industry: string | null;
  logo_url: string | null;
}

const STORAGE_KEY = "streambox.activeClientId";

export function useClients() {
  const { user } = useAuth();

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ["portal-clients", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clients")
        .select("id, name, industry, logo_url")
        .eq("archived", false)
        .order("name");
      if (error) throw error;
      return (data ?? []) as PortalClient[];
    },
  });

  const [activeId, setActiveId] = useState<string | null>(() =>
    typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null,
  );

  useEffect(() => {
    if (!clients.length) return;
    if (!activeId || !clients.some((c) => c.id === activeId)) {
      setActiveId(clients[0].id);
    }
  }, [clients, activeId]);

  const selectClient = (id: string) => {
    localStorage.setItem(STORAGE_KEY, id);
    setActiveId(id);
  };

  const activeClient = clients.find((c) => c.id === activeId) ?? null;

  return { clients, activeClient, activeClientId: activeClient?.id ?? null, selectClient, isLoading };
}
