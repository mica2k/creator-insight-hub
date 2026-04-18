import { useState } from 'react';
import { Plus, X, Crown, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line } from 'recharts';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { ChartCard } from '@/components/dashboard/ChartCard';

interface Competitor {
  id: string;
  name: string;
  handle: string;
  color: string;
  followers: number;
  growth: number;
  engagement: number;
  postsPerWeek: number;
  isYou?: boolean;
}

const initialCompetitors: Competitor[] = [
  { id: 'you', name: 'Mon entreprise', handle: '@monentreprise', color: 'hsl(207, 90%, 54%)', followers: 124800, growth: 4.2, engagement: 4.8, postsPerWeek: 9, isYou: true },
  { id: '1', name: 'Concurrent A', handle: '@concurrent_a', color: 'hsl(340, 82%, 54%)', followers: 218400, growth: 3.1, engagement: 3.2, postsPerWeek: 12 },
  { id: '2', name: 'Concurrent B', handle: '@concurrent_b', color: 'hsl(152, 69%, 46%)', followers: 89600, growth: 6.8, engagement: 5.4, postsPerWeek: 7 },
  { id: '3', name: 'Concurrent C', handle: '@concurrent_c', color: 'hsl(38, 92%, 50%)', followers: 156200, growth: 2.4, engagement: 2.9, postsPerWeek: 14 },
];

const radarData = [
  { metric: 'Audience', you: 70, compA: 95, compB: 55, compC: 80 },
  { metric: 'Engagement', you: 85, compA: 60, compB: 90, compC: 50 },
  { metric: 'Fréquence', you: 65, compA: 80, compB: 50, compC: 95 },
  { metric: 'Croissance', you: 75, compA: 55, compB: 95, compC: 40 },
  { metric: 'Vidéo', you: 80, compA: 70, compB: 60, compC: 65 },
  { metric: 'Réactivité', you: 90, compA: 50, compB: 75, compC: 60 },
];

const sovData = [
  { week: 'S1', you: 22, compA: 38, compB: 18, compC: 22 },
  { week: 'S2', you: 24, compA: 36, compB: 19, compC: 21 },
  { week: 'S3', you: 26, compA: 34, compB: 21, compC: 19 },
  { week: 'S4', you: 28, compA: 33, compB: 22, compC: 17 },
];

const topPosts = [
  { author: 'Concurrent B', preview: 'Reel produit avec influenceur micro-niche', likes: 18400, engagement: 8.2, type: 'Reel' },
  { author: 'Mon entreprise', preview: 'Carousel éducatif "5 erreurs à éviter"', likes: 12800, engagement: 6.4, type: 'Carousel' },
  { author: 'Concurrent A', preview: 'Lancement campagne avec célébrité', likes: 24600, engagement: 4.1, type: 'Vidéo' },
  { author: 'Concurrent C', preview: 'Post UGC client satisfait', likes: 8200, engagement: 5.8, type: 'Photo' },
];

const BenchmarkPage = () => {
  const [competitors, setCompetitors] = useState<Competitor[]>(initialCompetitors);
  const [newCompetitor, setNewCompetitor] = useState('');

  const tooltipStyle = {
    contentStyle: { backgroundColor: 'hsl(0,0%,100%)', border: '1px solid hsl(210,15%,90%)', borderRadius: 6, fontSize: 12 },
    labelStyle: { color: 'hsl(215,10%,45%)' },
  };

  const addCompetitor = () => {
    const trimmed = newCompetitor.trim();
    if (!trimmed || trimmed.length > 50) return;
    setCompetitors(prev => [...prev, {
      id: Date.now().toString(),
      name: trimmed,
      handle: trimmed.startsWith('@') ? trimmed : `@${trimmed}`,
      color: 'hsl(280, 70%, 55%)',
      followers: 0,
      growth: 0,
      engagement: 0,
      postsPerWeek: 0,
    }]);
    setNewCompetitor('');
  };

  const removeCompetitor = (id: string) => {
    setCompetitors(prev => prev.filter(c => c.id !== id));
  };

  const formatNum = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1)}K` : n.toString();

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Benchmark concurrentiel</h1>
            <p className="text-sm text-muted-foreground">Comparez vos performances à celles de vos concurrents</p>
          </div>
        </div>

        {/* Add competitor */}
        <div className="pbi-card p-4">
          <div className="flex flex-col md:flex-row gap-2">
            <input
              type="text"
              value={newCompetitor}
              onChange={e => setNewCompetitor(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addCompetitor()}
              placeholder="@concurrent_a, marque-x, …"
              maxLength={50}
              className="flex-1 px-3 py-2 bg-secondary border border-border rounded text-sm"
            />
            <button
              onClick={addCompetitor}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm font-medium hover:opacity-90"
            >
              <Plus size={16} /> Ajouter un concurrent
            </button>
          </div>
        </div>

        {/* Competitors comparison table */}
        <div className="pbi-card">
          <div className="pbi-card-header">Tableau comparatif</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left p-3">Acteur</th>
                  <th className="text-right p-3">Followers</th>
                  <th className="text-right p-3">Croissance 30j</th>
                  <th className="text-right p-3">Engagement</th>
                  <th className="text-right p-3">Posts/sem</th>
                  <th className="text-center p-3 w-10"></th>
                </tr>
              </thead>
              <tbody>
                {competitors.map(c => (
                  <tr key={c.id} className={`border-b border-border ${c.isYou ? 'bg-primary/5' : 'hover:bg-secondary/50'}`}>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                        <div>
                          <div className="font-medium flex items-center gap-1.5">
                            {c.name}
                            {c.isYou && <Crown size={12} className="text-primary" />}
                          </div>
                          <div className="text-[10px] text-muted-foreground">{c.handle}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-right font-medium">{formatNum(c.followers)}</td>
                    <td className="p-3 text-right">
                      <span className={`inline-flex items-center gap-1 font-medium ${c.growth > 0 ? 'text-success' : c.growth < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
                        {c.growth > 0 ? <TrendingUp size={12} /> : c.growth < 0 ? <TrendingDown size={12} /> : <Minus size={12} />}
                        {c.growth > 0 ? '+' : ''}{c.growth}%
                      </span>
                    </td>
                    <td className="p-3 text-right font-medium">{c.engagement}%</td>
                    <td className="p-3 text-right">{c.postsPerWeek}</td>
                    <td className="p-3 text-center">
                      {!c.isYou && (
                        <button
                          onClick={() => removeCompetitor(c.id)}
                          className="p-1 rounded hover:bg-destructive/10 hover:text-destructive text-muted-foreground"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <ChartCard title="Radar de performance">
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(210,15%,90%)" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} />
                <PolarRadiusAxis tick={{ fontSize: 10, fill: 'hsl(215,10%,45%)' }} />
                <Radar name="Vous" dataKey="you" stroke="hsl(207,90%,54%)" fill="hsl(207,90%,54%)" fillOpacity={0.3} />
                <Radar name="Concurrent A" dataKey="compA" stroke="hsl(340,82%,54%)" fill="hsl(340,82%,54%)" fillOpacity={0.15} />
                <Radar name="Concurrent B" dataKey="compB" stroke="hsl(152,69%,46%)" fill="hsl(152,69%,46%)" fillOpacity={0.15} />
                <Tooltip {...tooltipStyle} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
              </RadarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Share of Voice (%)">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={sovData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210,15%,90%)" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} tickFormatter={v => `${v}%`} />
                <Tooltip {...tooltipStyle} formatter={(v: number) => `${v}%`} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                <Line type="monotone" dataKey="you" name="Vous" stroke="hsl(207,90%,54%)" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="compA" name="Concurrent A" stroke="hsl(340,82%,54%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="compB" name="Concurrent B" stroke="hsl(152,69%,46%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="compC" name="Concurrent C" stroke="hsl(38,92%,50%)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Top posts */}
        <div className="pbi-card">
          <div className="pbi-card-header">Top contenus de la semaine (tous concurrents)</div>
          <div className="divide-y divide-border">
            {topPosts.sort((a, b) => b.engagement - a.engagement).map((post, i) => (
              <div key={i} className="p-3 flex items-center gap-3 hover:bg-secondary/50 transition-colors">
                <div className="w-8 h-8 rounded bg-secondary flex items-center justify-center text-xs font-bold text-muted-foreground">
                  #{i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{post.preview}</div>
                  <div className="text-xs text-muted-foreground">{post.author} · {post.type}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-foreground">{formatNum(post.likes)}</div>
                  <div className="text-xs text-success font-medium">{post.engagement}% eng.</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default BenchmarkPage;
