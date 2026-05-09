import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { KeyRound, LayoutDashboard, LogOut } from 'lucide-react';

const UnlockPage = () => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    const { data, error } = await supabase.rpc('redeem_access_key', { _code: code.trim() });
    setLoading(false);
    if (error) {
      toast({ title: 'Clé invalide', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Accès débloqué', description: `Bienvenue chez ${data?.[0]?.client_name || 'votre marque'} !` });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
            <KeyRound className="text-primary" size={28} />
          </div>
          <h1 className="text-2xl font-bold">Associer une marque</h1>
          <p className="text-muted-foreground text-sm mt-2">La clé d'accès est optionnelle. Sans clé, vous accédez à un dashboard vide.</p>
        </div>

        <form onSubmit={submit} className="pbi-card p-6 space-y-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Clé d'accès</label>
            <input
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              maxLength={64}
              placeholder="XXXX-XXXX-XXXX"
              className="mt-1 w-full px-3 py-2.5 bg-secondary border border-border rounded-md text-foreground font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-primary/50"
              required
            />
          </div>
          <button disabled={loading} className="w-full py-2.5 bg-primary text-primary-foreground font-semibold text-sm rounded-md hover:opacity-90 disabled:opacity-50">
            {loading ? 'Vérification…' : 'Associer la marque'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="w-full py-2.5 border border-border text-foreground font-semibold text-sm rounded-md hover:bg-secondary transition-colors inline-flex items-center justify-center gap-2"
          >
            <LayoutDashboard size={16} /> Continuer sans clé
          </button>
        </form>

        <button onClick={signOut} className="mt-6 mx-auto flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground">
          <LogOut size={12} /> Se déconnecter
        </button>
      </div>
    </div>
  );
};

export default UnlockPage;