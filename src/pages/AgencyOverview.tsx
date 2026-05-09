import { Users, Globe, Award, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { ChartCard } from '@/components/dashboard/ChartCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { creators, weeklyReachData, followerGrowthData, formatNumber, getTotalFollowers, getScoreColor } from '@/data/mockData';
import { useUserRole, useUserClients } from '@/hooks/useUserRole';

const AgencyOverview = () => {
  const navigate = useNavigate();
  const { isAdmin } = useUserRole();
  const { hasAccess, loading: clientsLoading } = useUserClients();
  const showDemoData = isAdmin || hasAccess;
  const visibleCreators = showDemoData ? creators : [];
  const activeCreators = visibleCreators.filter(c => !c.is_archived);
  const totalFollowers = activeCreators.reduce((sum, c) => sum + getTotalFollowers(c), 0);
  const avgScore = activeCreators.length ? activeCreators.reduce((sum, c) => sum + c.weightedScore, 0) / activeCreators.length : 0;
  const bestPerformer = activeCreators.length ? activeCreators.reduce((best, c) => c.weightedScore > best.weightedScore ? c : best) : null;

  const sorted = [...activeCreators].sort((a, b) => b.weightedScore - a.weightedScore);

  const chartTooltipStyle = {
    contentStyle: { backgroundColor: 'hsl(0,0%,18%)', border: '1px solid hsl(0,0%,23%)', borderRadius: 4, fontSize: 12 },
    labelStyle: { color: 'hsl(0,0%,63%)' },
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <KpiCard label="Total Creators" value={activeCreators.length.toString()} icon={<Users size={20} />} />
          <KpiCard label="Total Followers" value={formatNumber(totalFollowers)} delta={3.8} deltaLabel="30D" icon={<Globe size={20} />} />
          <KpiCard label="Avg Weighted Score" value={avgScore.toFixed(2) + '%'} accent icon={<Award size={20} />} />
          <KpiCard label="Best Performer" value={bestPerformer?.name.split(' ')[0] || '—'} icon={<Star size={20} />} />
        </div>

        {!clientsLoading && !showDemoData && (
          <div className="pbi-card p-8 text-center animate-fade-in">
            <h1 className="text-xl font-bold tracking-tight text-foreground">Dashboard vide</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Votre compte est actif. Les données apparaîtront ici dès qu'une marque sera associée à votre compte.
            </p>
          </div>
        )}

        {/* Leaderboard Table */}
        <div className="pbi-card animate-fade-in">
          <div className="pbi-card-header">Creator Leaderboard</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left p-3 w-12">#</th>
                  <th className="text-left p-3">Creator</th>
                  <th className="text-right p-3">IG Followers</th>
                  <th className="text-right p-3">YT Subs</th>
                  <th className="text-right p-3">FB Fans</th>
                  <th className="text-right p-3">Score</th>
                  <th className="text-right p-3">30D Growth</th>
                  <th className="text-center p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((creator, i) => (
                  <tr
                    key={creator.id}
                    className="border-b border-border hover:bg-secondary/50 cursor-pointer transition-colors"
                    onClick={() => navigate(`/creator/${creator.id}`)}
                  >
                    <td className="p-3 text-muted-foreground font-medium">{i + 1}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ backgroundColor: creator.color_hex, color: '#1F1F1F' }}>
                          {creator.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium text-foreground">{creator.name}</div>
                          <div className="text-[10px] text-muted-foreground">{creator.role}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-right pbi-platform-ig font-medium">
                      {creator.platforms.instagram ? formatNumber(creator.platforms.instagram.followers) : '—'}
                    </td>
                    <td className="p-3 text-right pbi-platform-yt font-medium">
                      {creator.platforms.youtube ? formatNumber(creator.platforms.youtube.followers) : '—'}
                    </td>
                    <td className="p-3 text-right pbi-platform-fb font-medium">
                      {creator.platforms.facebook ? formatNumber(creator.platforms.facebook.followers) : '—'}
                    </td>
                    <td className={`p-3 text-right font-bold ${getScoreColor(creator.weightedScore)}`}>
                      {creator.weightedScore.toFixed(2)}%
                    </td>
                    <td className={`p-3 text-right font-medium ${creator.growth30d >= 0 ? 'text-success' : 'text-decline'}`}>
                      {creator.growth30d >= 0 ? '+' : ''}{creator.growth30d}%
                    </td>
                    <td className="p-3 text-center"><StatusBadge status={creator.status} /></td>
                  </tr>
                ))}
                {sorted.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-sm text-muted-foreground">
                      Aucune donnée disponible pour le moment.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <ChartCard title="Total Reach per Platform (Weekly)">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={showDemoData ? weeklyReachData : []}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0,0%,23%)" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'hsl(0,0%,63%)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(0,0%,63%)' }} tickFormatter={formatNumber} />
                <Tooltip {...chartTooltipStyle} formatter={(v: number) => formatNumber(v)} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="instagram" name="Instagram" fill="hsl(340,82%,54%)" radius={[2, 2, 0, 0]} stackId="a" animationDuration={300} />
                <Bar dataKey="youtube" name="YouTube" fill="hsl(0,100%,50%)" radius={[2, 2, 0, 0]} stackId="a" animationDuration={300} />
                <Bar dataKey="facebook" name="Facebook" fill="hsl(214,89%,52%)" radius={[2, 2, 0, 0]} stackId="a" animationDuration={300} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Agency Follower Growth">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={showDemoData ? followerGrowthData : []}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0,0%,23%)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(0,0%,63%)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(0,0%,63%)' }} tickFormatter={formatNumber} />
                <Tooltip {...chartTooltipStyle} formatter={(v: number) => formatNumber(v)} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="instagram" name="Instagram" stroke="hsl(340,82%,54%)" strokeWidth={2} dot={false} animationDuration={300} />
                <Line type="monotone" dataKey="youtube" name="YouTube" stroke="hsl(0,100%,50%)" strokeWidth={2} dot={false} animationDuration={300} />
                <Line type="monotone" dataKey="facebook" name="Facebook" stroke="hsl(214,89%,52%)" strokeWidth={2} dot={false} animationDuration={300} />
                <Line type="monotone" dataKey="total" name="Total" stroke="hsl(47,89%,51%)" strokeWidth={2} dot={false} strokeDasharray="5 5" animationDuration={300} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AgencyOverview;
