import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Plus, Building2, Archive, ArchiveRestore } from 'lucide-react';

const AdminClientsPage = () => {
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');

  const load = async () => {
    const { data } = await supabase.from('clients').select('*').order('created_at', { ascending: false });
    setClients(data || []); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const { error } = await supabase.from('clients').insert({ name: name.trim().slice(0, 100), industry: industry.trim().slice(0, 80) || null });
    if (error) { toast({ title: 'Erreur', description: error.message, variant: 'destructive' }); return; }
    setName(''); setIndustry(''); setOpen(false); load();
    toast({ title: 'Marque créée' });
  };

  const toggleArchive = async (id: string, archived: boolean) => {
    await supabase.from('clients').update({ archived: !archived }).eq('id', id);
    load();
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Marques de l'agence</h1>
            <p className="text-sm text-muted-foreground">Gérez les marques que vous accompagnez et générez les clés d'accès.</p>
          </div>
          <button onClick={() => setOpen(!open)} className="inline-flex items-center gap-1.5 px-3 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-md hover:opacity-90">
            <Plus size={14} /> Ajouter une marque
          </button>
        </div>

        {open && (
          <form onSubmit={create} className="pbi-card p-4 grid md:grid-cols-3 gap-3 items-end">
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground">Nom</label>
              <input value={name} onChange={e => setName(e.target.value)} maxLength={100} required className="mt-1 w-full px-3 py-2 bg-secondary border border-border rounded-md text-sm" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground">Secteur</label>
              <input value={industry} onChange={e => setIndustry(e.target.value)} maxLength={80} className="mt-1 w-full px-3 py-2 bg-secondary border border-border rounded-md text-sm" />
            </div>
            <button className="px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-md">Créer</button>
          </form>
        )}

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Chargement…</div>
        ) : clients.length === 0 ? (
          <div className="pbi-card p-12 text-center">
            <Building2 className="mx-auto mb-3 text-muted-foreground" size={32} />
            <div className="text-sm text-muted-foreground">Aucune marque pour le moment.</div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clients.map(c => (
              <div key={c.id} className={`pbi-card p-5 group hover:border-primary/40 transition-all ${c.archived ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">
                    {c.name.charAt(0)}
                  </div>
                  <button onClick={() => toggleArchive(c.id, c.archived)} className="text-muted-foreground hover:text-foreground p-1" title={c.archived ? 'Restaurer' : 'Archiver'}>
                    {c.archived ? <ArchiveRestore size={14} /> : <Archive size={14} />}
                  </button>
                </div>
                <Link to={`/admin/clients/${c.id}`} className="block">
                  <div className="font-bold text-base mb-0.5">{c.name}</div>
                  <div className="text-xs text-muted-foreground">{c.industry || 'Sans secteur'}</div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminClientsPage;