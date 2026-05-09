import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { supabase } from '@/integrations/supabase/client';
import { format, isBefore, differenceInHours } from 'date-fns';
import { fr } from 'date-fns/locale';
import { AlertTriangle, Check, X, Clock } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const AdminCalendarPage = () => {
  const [appts, setAppts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data } = await supabase
      .from('appointments')
      .select('*, profiles:user_id(full_name)')
      .order('scheduled_at', { ascending: true });
    setAppts(data || []); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const setStatus = async (id: string, status: string) => {
    await supabase.from('appointments').update({ status }).eq('id', id);
    toast({ title: status === 'confirmed' ? 'RDV confirmé' : 'RDV refusé' });
    load();
  };

  const upcoming = appts.filter(a => !isBefore(new Date(a.scheduled_at), new Date()));
  const past = appts.filter(a => isBefore(new Date(a.scheduled_at), new Date()));

  const Row = ({ a }: { a: any }) => {
    const d = new Date(a.scheduled_at);
    const hours = differenceInHours(d, new Date());
    const urgent = hours >= 0 && hours < 48;
    return (
      <div className={`p-4 rounded-lg border ${urgent ? 'border-destructive/40 bg-destructive/5' : 'border-border bg-card'}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <div className="font-semibold">{a.subject}</div>
              {urgent && (
                <span className="text-[10px] uppercase font-bold bg-destructive/15 text-destructive px-2 py-0.5 rounded inline-flex items-center gap-1">
                  <AlertTriangle size={10} /> &lt; 48h
                </span>
              )}
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-3 flex-wrap">
              <span className="flex items-center gap-1"><Clock size={11} /> {format(d, "EEEE d MMM 'à' HH:mm", { locale: fr })}</span>
              <span>par {a.profiles?.full_name || 'Utilisateur'}</span>
              <span className="text-[10px] uppercase font-bold bg-secondary px-2 py-0.5 rounded">{a.status}</span>
            </div>
            {a.notes && <div className="text-xs text-muted-foreground mt-2 line-clamp-2">{a.notes}</div>}
          </div>
          {a.status === 'pending' && (
            <div className="flex gap-1 shrink-0">
              <button onClick={() => setStatus(a.id, 'confirmed')} className="p-2 rounded bg-success/15 text-success hover:bg-success/25" title="Confirmer"><Check size={14} /></button>
              <button onClick={() => setStatus(a.id, 'declined')} className="p-2 rounded bg-destructive/15 text-destructive hover:bg-destructive/25" title="Refuser"><X size={14} /></button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Calendrier des rendez-vous</h1>
          <p className="text-sm text-muted-foreground">Tous les RDV pris par vos clients. Les RDV à moins de 48h sont marqués en rouge.</p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">À venir ({upcoming.length})</h2>
          {loading ? <div className="text-muted-foreground text-sm">Chargement…</div> :
           upcoming.length === 0 ? <div className="text-sm text-muted-foreground py-6 text-center pbi-card">Aucun rendez-vous à venir.</div> :
           <div className="space-y-2">{upcoming.map(a => <Row key={a.id} a={a} />)}</div>}
        </div>

        {past.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Passés ({past.length})</h2>
            <div className="space-y-2 opacity-60">{past.slice(0, 10).map(a => <Row key={a.id} a={a} />)}</div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminCalendarPage;