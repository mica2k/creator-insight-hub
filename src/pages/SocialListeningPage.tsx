import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { ChartCard } from '@/components/dashboard/ChartCard';
import { Search, TrendingUp, TrendingDown, Hash, Globe, AlertTriangle, Bell, Smile, Frown, Meh } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { formatNumber } from '@/data/mockData';

const sentimentData = [
  { date: '15 Mar', positive: 68, neutral: 22, negative: 10 },
  { date: '16 Mar', positive: 72, neutral: 18, negative: 10 },
  { date: '17 Mar', positive: 65, neutral: 25, negative: 10 },
  { date: '18 Mar', positive: 58, neutral: 20, negative: 22 },
  { date: '19 Mar', positive: 70, neutral: 20, negative: 10 },
  { date: '20 Mar', positive: 75, neutral: 17, negative: 8 },
  { date: '21 Mar', positive: 78, neutral: 15, negative: 7 },
];

const mentionVolumeData = [
  { date: '15 Mar', mentions: 234 },
  { date: '16 Mar', mentions: 312 },
  { date: '17 Mar', mentions: 289 },
  { date: '18 Mar', mentions: 456 },
  { date: '19 Mar', mentions: 378 },
  { date: '20 Mar', mentions: 423 },
  { date: '21 Mar', mentions: 512 },
];

const sourceBreakdown = [
  { name: 'Instagram', value: 42, color: 'hsl(340,82%,54%)' },
  { name: 'YouTube', value: 28, color: 'hsl(0,100%,50%)' },
  { name: 'Facebook', value: 15, color: 'hsl(214,89%,52%)' },
  { name: 'Twitter/X', value: 10, color: 'hsl(200,10%,50%)' },
  { name: 'Blogs', value: 5, color: 'hsl(152,69%,46%)' },
];

const trendingTopics = [
  { hashtag: '#CreatorEconomy', volume: 45200, change: 23, sentiment: 'positive' as const },
  { hashtag: '#AIContent', volume: 38900, change: 45, sentiment: 'positive' as const },
  { hashtag: '#StreamBox', volume: 12400, change: 12, sentiment: 'positive' as const },
  { hashtag: '#ShortFormVideo', volume: 67800, change: -5, sentiment: 'neutral' as const },
  { hashtag: '#InfluencerMarketing', volume: 34500, change: 8, sentiment: 'neutral' as const },
  { hashtag: '#ContentBurnout', volume: 8900, change: 67, sentiment: 'negative' as const },
];

const recentMentions = [
  { id: '1', source: 'Instagram', author: '@tech_daily', text: '@StreamBox vient de sortir une analyse incroyable sur le futur des créateurs 🚀', sentiment: 'positive', time: '2h' },
  { id: '2', source: 'YouTube', author: 'CreatorInsights', text: 'Comme le montre StreamBox dans leur dernier épisode, le marché évolue rapidement', sentiment: 'positive', time: '4h' },
  { id: '3', source: 'Twitter/X', author: '@media_critic', text: 'Les chiffres de StreamBox sont discutables, manque de sources vérifiables', sentiment: 'negative', time: '6h' },
  { id: '4', source: 'Blog', author: 'MediaTrends.fr', text: 'StreamBox s\'impose comme une référence dans l\'analyse des réseaux sociaux', sentiment: 'positive', time: '8h' },
  { id: '5', source: 'Facebook', author: 'Marketing Pro Group', text: 'Quelqu\'un utilise les méthodes de StreamBox ? Retours d\'expérience ?', sentiment: 'neutral', time: '12h' },
];

const alerts = [
  { id: '1', type: 'spike', message: 'Pic de mentions détecté (+120% en 2h)', time: '09:30', severity: 'warning' as const },
  { id: '2', type: 'sentiment', message: 'Sentiment négatif en hausse sur YouTube', time: '08:15', severity: 'danger' as const },
  { id: '3', type: 'trend', message: '#AIContent trending — opportunité de contenu', time: '07:00', severity: 'info' as const },
];

const chartTooltipStyle = {
  contentStyle: { backgroundColor: 'hsl(0,0%,100%)', border: '1px solid hsl(210,15%,90%)', borderRadius: 4, fontSize: 12 },
  labelStyle: { color: 'hsl(215,10%,45%)' },
};

const SocialListeningPage = () => {
  const [searchTerm, setSearchTerm] = useState('StreamBox');
  const [timeRange, setTimeRange] = useState('7d');

  const totalMentions = mentionVolumeData.reduce((s, d) => s + d.mentions, 0);
  const avgSentiment = sentimentData.reduce((s, d) => s + d.positive, 0) / sentimentData.length;

  return (
    <DashboardLayout>
      <div className="space-y-4 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-foreground">Social Listening</h1>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Marque, hashtag, sujet..."
                className="pl-8 pr-3 py-1.5 bg-card border border-border rounded text-sm w-64 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
            <select value={timeRange} onChange={e => setTimeRange(e.target.value)} className="px-3 py-1.5 bg-card border border-border rounded text-sm text-foreground">
              <option value="24h">24 heures</option>
              <option value="7d">7 jours</option>
              <option value="30d">30 jours</option>
              <option value="90d">90 jours</option>
            </select>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-4 gap-3">
          <div className="pbi-card p-4">
            <div className="pbi-kpi-label">Total Mentions</div>
            <div className="pbi-kpi text-foreground">{formatNumber(totalMentions)}</div>
            <div className="text-xs text-success font-medium mt-1">+18% vs période précédente</div>
          </div>
          <div className="pbi-card p-4">
            <div className="pbi-kpi-label">Sentiment Positif</div>
            <div className="pbi-kpi text-success">{avgSentiment.toFixed(0)}%</div>
            <div className="flex items-center gap-1 mt-1"><Smile size={12} className="text-success" /><span className="text-xs text-muted-foreground">En hausse</span></div>
          </div>
          <div className="pbi-card p-4">
            <div className="pbi-kpi-label">Portée Estimée</div>
            <div className="pbi-kpi text-foreground">2.4M</div>
            <div className="text-xs text-muted-foreground mt-1">Reach potentiel</div>
          </div>
          <div className="pbi-card p-4">
            <div className="pbi-kpi-label">Share of Voice</div>
            <div className="pbi-kpi text-primary">34%</div>
            <div className="text-xs text-success font-medium mt-1">+5pts vs concurrents</div>
          </div>
        </div>

        {/* Alerts */}
        {alerts.length > 0 && (
          <div className="flex gap-2 overflow-x-auto">
            {alerts.map(alert => (
              <div key={alert.id} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs shrink-0 ${
                alert.severity === 'danger' ? 'bg-decline/10 border-decline/30 text-decline' :
                alert.severity === 'warning' ? 'bg-warning/10 border-warning/30 text-warning' :
                'bg-primary/10 border-primary/30 text-primary'
              }`}>
                {alert.severity === 'danger' ? <AlertTriangle size={13} /> : <Bell size={13} />}
                <span className="font-medium">{alert.message}</span>
                <span className="text-[10px] opacity-70">{alert.time}</span>
              </div>
            ))}
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-2 gap-3">
          <ChartCard title="Volume de Mentions">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={mentionVolumeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} />
                <Tooltip {...chartTooltipStyle} />
                <Area type="monotone" dataKey="mentions" stroke="hsl(207,90%,54%)" fill="hsl(207,90%,54%)" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Évolution du Sentiment">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={sentimentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} />
                <Tooltip {...chartTooltipStyle} />
                <Area type="monotone" dataKey="positive" name="Positif" stackId="1" stroke="hsl(152,69%,46%)" fill="hsl(152,69%,46%)" fillOpacity={0.3} />
                <Area type="monotone" dataKey="neutral" name="Neutre" stackId="1" stroke="hsl(38,92%,50%)" fill="hsl(38,92%,50%)" fillOpacity={0.3} />
                <Area type="monotone" dataKey="negative" name="Négatif" stackId="1" stroke="hsl(0,84%,60%)" fill="hsl(0,84%,60%)" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {/* Trending Topics */}
          <div className="pbi-card">
            <div className="pbi-card-header">Sujets Tendance</div>
            <div className="p-3 space-y-2">
              {trendingTopics.map((topic, i) => (
                <div key={i} className="flex items-center gap-2 py-1.5">
                  <Hash size={13} className="text-primary shrink-0" />
                  <span className="text-sm font-medium text-foreground flex-1 truncate">{topic.hashtag}</span>
                  <span className="text-xs text-muted-foreground">{formatNumber(topic.volume)}</span>
                  <span className={`text-xs font-medium flex items-center gap-0.5 ${topic.change >= 0 ? 'text-success' : 'text-decline'}`}>
                    {topic.change >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                    {topic.change >= 0 ? '+' : ''}{topic.change}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Source Breakdown */}
          <div className="pbi-card">
            <div className="pbi-card-header">Sources des Mentions</div>
            <div className="p-3 flex items-center justify-center">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={sourceBreakdown} cx="50%" cy="50%" outerRadius={70} innerRadius={40} dataKey="value" paddingAngle={3}>
                    {sourceBreakdown.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, backgroundColor: 'hsl(0,0%,100%)', border: '1px solid hsl(210,15%,90%)', borderRadius: 4 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="px-3 pb-3 flex flex-wrap gap-2 justify-center">
              {sourceBreakdown.map((s, i) => (
                <div key={i} className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: s.color }} />
                  {s.name} ({s.value}%)
                </div>
              ))}
            </div>
          </div>

          {/* Recent Mentions */}
          <div className="pbi-card">
            <div className="pbi-card-header">Mentions Récentes</div>
            <div className="p-2 space-y-1.5 max-h-[300px] overflow-auto">
              {recentMentions.map(m => (
                <div key={m.id} className="p-2.5 rounded border border-border/50 bg-secondary/20">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-xs font-semibold text-foreground">{m.author}</span>
                    <span className="text-[10px] text-muted-foreground">• {m.source}</span>
                    <span className="ml-auto text-[10px] text-muted-foreground">{m.time}</span>
                    {m.sentiment === 'positive' ? <Smile size={11} className="text-success" /> : m.sentiment === 'negative' ? <Frown size={11} className="text-decline" /> : <Meh size={11} className="text-muted-foreground" />}
                  </div>
                  <p className="text-[11px] text-foreground/80 leading-relaxed">{m.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SocialListeningPage;
