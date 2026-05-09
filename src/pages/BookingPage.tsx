import { useEffect, useState } from 'react';
import { format, addDays, isBefore, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Calendar } from '@/components/ui/calendar';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { Clock, AlertCircle } from 'lucide-react';

const SLOTS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

const BookingPage = () => {
  const { user } = useAuth();
  const [date, setDate] = useState<Date | undefined>(addDays(new Date(), 3));
  const [slot, setSlot] = useState<string>('10:00');
  const [subject, setSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [appts, setAppts] = useState<any[]>([]);

  const minDate = addDays(startOfDay(new Date()), 2);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from('appointments').select('*').eq('user_id', user.id).order('scheduled_at', { ascending: true });
    setAppts(data || []);
  };
  useEffect(() => { load(); }, [user]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !user) return;
    const [h, m] = slot.split(':').map(Number);
    const scheduled = new Date(date); scheduled.setHours(h, m, 0, 0);
    if (isBefore(scheduled, addDays(new Date(), 2))) {
      toast({ title: 'Trop tôt', description: 'Les rendez-vous doivent être pris au moins 48h à l\'avance.', variant: 'destructive' });
      return;
    }
    if (!subject.trim()) {
      toast({ title: 'Sujet requis', variant: 'destructive' }); return;
    }
    setLoading(true);
    const { error } = await supabase.from('appointments').insert({
      user_id: user.id,
      subject: subject.trim().slice(0, 200),
      notes: notes.trim().slice(0, 1000) || null,
      scheduled_at: scheduled.toISOString(),
      duration_min: 30,
    });
    setLoading(false);
    if (error) { toast({ title: 'Erreur', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Rendez-vous confirmé', description: format(scheduled, "EEEE d MMMM 'à' HH:mm", { locale: fr }) });
    setSubject(''); setNotes(''); load();
  };

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Prendre rendez-vous</h1>
          <p className="text-sm text-muted-foreground">Réservez un créneau avec votre account manager — minimum 48h à l'avance.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          <form onSubmit={submit} className="pbi-card p-5 space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Date</label>
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                disabled={d => isBefore(d, minDate)}
                locale={fr}
                className="rounded-md border border-border mt-1 pointer-events-auto"
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Créneau</label>
              <div className="grid grid-cols-4 gap-2 mt-1">
                {SLOTS.map(s => (
                  <button type="button" key={s} onClick={() => setSlot(s)}
                    className={`px-2 py-2 rounded-md text-sm font-medium border transition-colors ${slot === s ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-secondary'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sujet</label>
              <input value={subject} onChange={e => setSubject(e.target.value)} maxLength={200}
                className="mt-1 w-full px-3 py-2 bg-secondary border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" required />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Notes (optionnel)</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} maxLength={1000}
                className="mt-1 w-full px-3 py-2 bg-secondary border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
            </div>
            <button disabled={loading} className="w-full py-2.5 bg-primary text-primary-foreground font-semibold text-sm rounded-md hover:opacity-90 disabled:opacity-50">
              {loading ? '…' : 'Confirmer le rendez-vous'}
            </button>
          </form>

          <div className="pbi-card p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Mes rendez-vous</h2>
            {appts.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-12">Aucun rendez-vous prévu.</div>
            ) : (
              <ul className="space-y-2">
                {appts.map(a => {
                  const d = new Date(a.scheduled_at);
                  const past = isBefore(d, new Date());
                  return (
                    <li key={a.id} className={`p-3 rounded-md border ${past ? 'border-border opacity-60' : 'border-primary/30 bg-primary/5'}`}>
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="font-semibold text-sm">{a.subject}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                            <Clock size={11} /> {format(d, "EEEE d MMM 'à' HH:mm", { locale: fr })}
                          </div>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${a.status === 'confirmed' ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'}`}>{a.status}</span>
                      </div>
                      {a.notes && <div className="text-xs text-muted-foreground mt-2">{a.notes}</div>}
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="mt-4 p-3 rounded-md bg-secondary/50 text-xs text-muted-foreground flex gap-2">
              <AlertCircle size={14} className="shrink-0 text-primary" />
              Les rendez-vous doivent être pris minimum 48h à l'avance pour permettre la préparation.
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default BookingPage;