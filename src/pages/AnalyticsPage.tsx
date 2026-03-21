import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { ChartCard } from '@/components/dashboard/ChartCard';
import { Download, Calendar, TrendingUp, TrendingDown, Eye, Heart, MessageSquare, Share2, Users, Target, Clock } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { creators, contentItems, formatNumber, weeklyReachData } from '@/data/mockData';

const engagementByHour = [
  { hour: '6h', rate: 2.1 }, { hour: '8h', rate: 4.5 }, { hour: '10h', rate: 5.8 },
  { hour: '12h', rate: 7.2 }, { hour: '14h', rate: 6.1 }, { hour: '16h', rate: 5.4 },
  { hour: '18h', rate: 8.9 }, { hour: '20h', rate: 9.4 }, { hour: '22h', rate: 6.8 },
  { hour: '00h', rate: 3.2 },
];

const engagementByDay = [
  { day: 'Lun', rate: 5.2 }, { day: 'Mar', rate: 6.1 }, { day: 'Mer', rate: 5.8 },
  { day: 'Jeu', rate: 7.4 }, { day: 'Ven', rate: 6.9 }, { day: 'Sam', rate: 8.2 },
  { day: 'Dim', rate: 7.1 },
];

const performanceData = [
  { date: '1 Mar', impressions: 89000, reach: 67000, engagement: 5.2 },
  { date: '5 Mar', impressions: 102000, reach: 78000, engagement: 5.8 },
  { date: '9 Mar', impressions: 134000, reach: 95000, engagement: 6.1 },
  { date: '13 Mar', impressions: 118000, reach: 82000, engagement: 5.5 },
  { date: '17 Mar', impressions: 156000, reach: 112000, engagement: 7.2 },
  { date: '21 Mar', impressions: 178000, reach: 134000, engagement: 7.8 },
];

const topPosts = contentItems
  .sort((a, b) => b.engagementRate - a.engagementRate)
  .slice(0, 5);

const benchmarks = [
  { metric: 'Taux d\'engagement', yours: 5.8, industry: 3.2, diff: 81 },
  { metric: 'Portée organique', yours: 24, industry: 18, diff: 33 },
  { metric: 'Taux de clics', yours: 4.2, industry: 2.8, diff: 50 },
  { metric: 'Taux de rétention', yours: 48, industry: 42, diff: 14 },
];

const chartTooltipStyle = {
  contentStyle: { backgroundColor: 'hsl(0,0%,100%)', border: '1px solid hsl(210,15%,90%)', borderRadius: 4, fontSize: 12 },
  labelStyle: { color: 'hsl(215,10%,45%)' },
};

const AnalyticsPage = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedPlatform, setSelectedPlatform] = useState<'all' | 'instagram' | 'youtube' | 'facebook'>('all');

  const totalImpressions = performanceData.reduce((s, d) => s + d.impressions, 0);
  const totalReach = performanceData.reduce((s, d) => s + d.reach, 0);
  const avgEngagement = performanceData.reduce((s, d) => s + d.engagement, 0) / performanceData.length;

  return (
    <DashboardLayout>
      <div className="space-y-4 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-foreground">Analytics</h1>
          <div className="flex items-center gap-2">
            <select value={selectedPlatform} onChange={e => setSelectedPlatform(e.target.value as any)} className="px-3 py-1.5 bg-card border border-border rounded text-sm text-foreground">
              <option value="all">Toutes les plateformes</option>
              <option value="instagram">Instagram</option>
              <option value="youtube">YouTube</option>
              <option value="facebook">Facebook</option>
            </select>
            <select value={timeRange} onChange={e => setTimeRange(e.target.value)} className="px-3 py-1.5 bg-card border border-border rounded text-sm text-foreground">
              <option value="7d">7 jours</option>
              <option value="30d">30 jours</option>
              <option value="90d">90 jours</option>
              <option value="1y">1 an</option>
            </select>
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary border border-border rounded text-sm text-foreground hover:bg-muted transition-colors">
              <Download size={14} /> Exporter
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-5 gap-3">
          <div className="pbi-card p-4">
            <div className="pbi-kpi-label flex items-center gap-1"><Eye size={12} /> Impressions</div>
            <div className="pbi-kpi text-foreground">{formatNumber(totalImpressions)}</div>
            <div className="text-xs text-success font-medium mt-1 flex items-center gap-0.5"><TrendingUp size={11} /> +22%</div>
          </div>
          <div className="pbi-card p-4">
            <div className="pbi-kpi-label flex items-center gap-1"><Users size={12} /> Portée</div>
            <div className="pbi-kpi text-foreground">{formatNumber(totalReach)}</div>
            <div className="text-xs text-success font-medium mt-1 flex items-center gap-0.5"><TrendingUp size={11} /> +18%</div>
          </div>
          <div className="pbi-card p-4">
            <div className="pbi-kpi-label flex items-center gap-1"><Heart size={12} /> Engagement</div>
            <div className="pbi-kpi text-primary">{avgEngagement.toFixed(1)}%</div>
            <div className="text-xs text-success font-medium mt-1 flex items-center gap-0.5"><TrendingUp size={11} /> +0.8pts</div>
          </div>
          <div className="pbi-card p-4">
            <div className="pbi-kpi-label flex items-center gap-1"><Share2 size={12} /> Partages</div>
            <div className="pbi-kpi text-foreground">12.4K</div>
            <div className="text-xs text-decline font-medium mt-1 flex items-center gap-0.5"><TrendingDown size={11} /> -3%</div>
          </div>
          <div className="pbi-card p-4">
            <div className="pbi-kpi-label flex items-center gap-1"><Target size={12} /> Conversions</div>
            <div className="pbi-kpi text-foreground">847</div>
            <div className="text-xs text-success font-medium mt-1 flex items-center gap-0.5"><TrendingUp size={11} /> +15%</div>
          </div>
        </div>

        {/* Performance Chart */}
        <ChartCard title="Performance Globale">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} />
              <YAxis yAxisId="left" tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} tickFormatter={formatNumber} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} unit="%" />
              <Tooltip {...chartTooltipStyle} />
              <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              <Area yAxisId="left" type="monotone" dataKey="impressions" name="Impressions" stroke="hsl(207,90%,54%)" fill="hsl(207,90%,54%)" fillOpacity={0.1} strokeWidth={2} />
              <Area yAxisId="left" type="monotone" dataKey="reach" name="Portée" stroke="hsl(152,69%,46%)" fill="hsl(152,69%,46%)" fillOpacity={0.1} strokeWidth={2} />
              <Line yAxisId="right" type="monotone" dataKey="engagement" name="Engagement %" stroke="hsl(38,92%,50%)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="grid grid-cols-2 gap-3">
          {/* Best Time to Post */}
          <ChartCard title="Meilleur Moment pour Publier (par heure)">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={engagementByHour}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} unit="%" />
                <Tooltip {...chartTooltipStyle} />
                <Bar dataKey="rate" name="Engagement %" fill="hsl(207,90%,54%)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Engagement par Jour">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={engagementByDay}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} unit="%" />
                <Tooltip {...chartTooltipStyle} />
                <Bar dataKey="rate" name="Engagement %" fill="hsl(152,69%,46%)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Top Posts */}
          <div className="pbi-card">
            <div className="pbi-card-header">Top Posts par Engagement</div>
            <div className="p-3 space-y-2">
              {topPosts.map((post, i) => {
                const creator = creators.find(c => c.id === post.creatorId);
                return (
                  <div key={post.id} className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0">
                    <span className="text-lg font-bold text-muted-foreground w-6 text-center">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-foreground truncate">{post.title}</div>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                        <span>{creator?.name}</span>
                        <span className={`pbi-platform-${post.platform === 'instagram' ? 'ig' : post.platform === 'youtube' ? 'yt' : 'fb'}`}>{post.platform}</span>
                        <span>{post.published_at}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-primary">{post.engagementRate}%</div>
                      <div className="text-[10px] text-muted-foreground">{formatNumber(post.views)} vues</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Industry Benchmarks */}
          <div className="pbi-card">
            <div className="pbi-card-header">Benchmarks Industrie</div>
            <div className="p-3 space-y-3">
              {benchmarks.map((b, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-foreground">{b.metric}</span>
                    <span className="text-xs text-success font-medium">+{b.diff}% au-dessus</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min((b.yours / (b.yours + 2)) * 100, 100)}%` }} />
                      </div>
                      <div className="flex justify-between mt-0.5 text-[10px]">
                        <span className="text-primary font-medium">Vous: {b.yours}%</span>
                        <span className="text-muted-foreground">Industrie: {b.industry}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AnalyticsPage;
