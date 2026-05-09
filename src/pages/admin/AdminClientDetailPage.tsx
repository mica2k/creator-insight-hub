import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { ArrowLeft, KeyRound, Plus, Copy, Check, Users, BarChart3 } from 'lucide-react';
import { format } from 'date-fns';

function genCode() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const part = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${part()}-${part()}-${part()}`;
}

const AdminClientDetailPage = () => {
  const { id } = useParams();
  const [client, setClient] = useState<any>(null);
  const [keys, setKeys] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [tab, setTab] = useState<'overview' | 'keys' | 'members'>('overview');
  const [copied, setCopied] = useState<string | null>(null);

  const load = async () => {
    if (!id) return;
    const [{ data: c }, { data: k }, { data: m }] = await Promise.all([
      supabase.from('clients').select('*').eq('id', id).maybeSingle(),
      supabase.from('access_keys').select('*').eq('client_id', id).order('created_at', { ascending: false }),
      supabase.from('user_clients').select('user_id, granted_at, profiles:user_id(full_name)').eq('client_id', id),
    ]);
    setClient(c); setKeys(k || []); setMembers(m || []);
  };
  useEffect(() => { load(); }, [id]);

  const generate = async () => {
    if (!id) return;
    const code = genCode();
    const { error } = await supabase.from('access_keys').insert({ code, client_id: id });
    if (error) { toast({ title: 'Erreur', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Clé générée', description: code });
    load();
  };

  const revoke = async (kid: string) => {
    await supabase.from('access_keys').update({ revoked: true }).eq('id', kid);
    load();
  };

  const copy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(code); setTimeout(() => setCopied(null), 1500);
  };

  if (!client) return <DashboardLayout><div className="text-center py-12 text-muted-foreground">Chargement…</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <Link to="/admin/clients" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={14} /> Toutes les marques
        </Link>

        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-2xl">
            {client.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{client.name}</h1>
            <p className="text-sm text-muted-foreground">{client.industry || 'Sans secteur'}</p>
          </div>
        </div>

        <div className="border-b border-border flex gap-1">
          {[
            { k: 'overview', label: 'Vue d\'ensemble', Icon: BarChart3 },
            { k: 'keys', label: 'Clés d\'accès', Icon: KeyRound },
            { k: 'members', label: `Membres (${members.length})`, Icon: Users },
          ].map(t => (
            <button key={t.k} onClick={() => setTab(t.k as any)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-1.5 ${tab === t.k ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
              <t.Icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { label: 'Clés actives', value: keys.filter(k => !k.revoked && !k.used_by).length },
              { label: 'Membres', value: members.length },
              { label: 'Clés utilisées', value: keys.filter(k => k.used_by).length },
            ].map(s => (
              <div key={s.label} className="pbi-card p-5">
                <div className="pbi-kpi-label">{s.label}</div>
                <div className="pbi-kpi text-primary mt-1">{s.value}</div>
              </div>
            ))}
          </div>
        )}

        {tab === 'keys' && (
          <div className="space-y-3">
            <button onClick={generate} className="inline-flex items-center gap-1.5 px-3 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-md hover:opacity-90">
              <Plus size={14} /> Générer une nouvelle clé
            </button>
            <div className="pbi-card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-secondary text-xs uppercase tracking-wider text-muted-foreground">
                  <tr><th className="text-left px-4 py-2">Code</th><th className="text-left px-4 py-2">Statut</th><th className="text-left px-4 py-2">Créée</th><th className="text-right px-4 py-2"></th></tr>
                </thead>
                <tbody>
                  {keys.length === 0 ? (
                    <tr><td colSpan={4} className="text-center py-8 text-muted-foreground">Aucune clé pour cette marque.</td></tr>
                  ) : keys.map(k => {
                    const status = k.revoked ? { label: 'Révoquée', cls: 'bg-destructive/15 text-destructive' }
                      : k.used_by ? { label: 'Utilisée', cls: 'bg-success/15 text-success' }
                      : { label: 'Active', cls: 'bg-primary/15 text-primary' };
                    return (
                      <tr key={k.id} className="border-t border-border">
                        <td className="px-4 py-2.5 font-mono">{k.code}</td>
                        <td className="px-4 py-2.5"><span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${status.cls}`}>{status.label}</span></td>
                        <td className="px-4 py-2.5 text-muted-foreground text-xs">{format(new Date(k.created_at), 'dd/MM/yyyy')}</td>
                        <td className="px-4 py-2.5 text-right">
                          <button onClick={() => copy(k.code)} className="p-1.5 hover:bg-secondary rounded mr-1" title="Copier">
                            {copied === k.code ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                          </button>
                          {!k.revoked && !k.used_by && (
                            <button onClick={() => revoke(k.id)} className="text-xs text-destructive hover:underline px-2">Révoquer</button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'members' && (
          <div className="pbi-card p-5">
            {members.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-8">Aucun membre n'a encore activé une clé pour cette marque.</div>
            ) : (
              <ul className="divide-y divide-border">
                {members.map((m: any) => (
                  <li key={m.user_id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">{m.profiles?.full_name || 'Utilisateur'}</div>
                      <div className="text-xs text-muted-foreground font-mono">{m.user_id}</div>
                    </div>
                    <div className="text-xs text-muted-foreground">Accès depuis le {format(new Date(m.granted_at), 'dd/MM/yyyy')}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminClientDetailPage;