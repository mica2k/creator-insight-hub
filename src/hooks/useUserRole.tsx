import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export function useUserRole() {
  const { user, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { setIsAdmin(false); setLoading(false); return; }
    setLoading(true);
    supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .then(({ data }) => {
        setIsAdmin(!!data?.some(r => r.role === 'admin'));
        setLoading(false);
      });
  }, [user, authLoading]);

  return { isAdmin, loading: loading || authLoading };
}

export function useUserClients() {
  const { user, loading: authLoading } = useAuth();
  const [clientIds, setClientIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { setClientIds([]); setLoading(false); return; }
    setLoading(true);
    supabase
      .from('user_clients')
      .select('client_id')
      .eq('user_id', user.id)
      .then(({ data }) => {
        setClientIds((data || []).map(r => r.client_id));
        setLoading(false);
      });
  }, [user, authLoading]);

  return { clientIds, hasAccess: clientIds.length > 0, loading: loading || authLoading };
}