import { useParams, useNavigate } from 'react-router-dom';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { PlatformKpiCard } from '@/components/dashboard/PlatformKpiCard';
import { ChartCard } from '@/components/dashboard/ChartCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { creators, contentItems, formatNumber, getScoreColor } from '@/data/mockData';
import { ChevronLeft, ChevronRight, Instagram, Youtube, Facebook, Info } from 'lucide-react';
import { useState } from 'react';

const CreatorProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const creator = creators.find(c => c.id === id);
  const [showScoreTooltip, setShowScoreTooltip] = useState(false);

  if (!creator) {
    return <DashboardLayout><div className="text-muted-foreground p-8">Creator not found</div></DashboardLayout>;
  }

  const creatorContent = contentItems.filter(c => c.creatorId === creator.id);
  const creatorIndex = creators.findIndex(c => c.id === id);

  // Build engagement data from mock
  const engagementData = [
    { week: 'W1', instagram: 4.8, youtube: 6.2, facebook: 1.9 },
    { week: 'W2', instagram: 5.1, youtube: 6.5, facebook: 2.0 },
    { week: 'W3', instagram: 4.9, youtube: 6.8, facebook: 1.8 },
    { week: 'W4', instagram: 5.2, youtube: 7.0, facebook: 2.1 },
  ];

  const reachData = [
    { week: 'W1', reach: 78000, impressions: 210000 },
    { week: 'W2', reach: 82000, impressions: 225000 },
    { week: 'W3', reach: 85000, impressions: 230000 },
    { week: 'W4', reach: 89000, impressions: 234000 },
  ];

  const chartTooltip = {
    contentStyle: { backgroundColor: 'hsl(0,0%,18%)', border: '1px solid hsl(0,0%,23%)', borderRadius: 4, fontSize: 12 },
    labelStyle: { color: 'hsl(0,0%,63%)' },
  };

  // Score breakdown
  const scoreBreakdown = (['instagram', 'youtube', 'facebook'] as const)
    .filter(p => creator.platforms[p])
    .map(p => {
      const d = creator.platforms[p]!;
      return { platform: p, er: d.engagementRate, followers: d.followers, contribution: d.engagementRate * d.followers };
    });
  const totalFollowers = scoreBreakdown.reduce((s, x) => s + x.followers, 0);
  const totalContribution = scoreBreakdown.reduce((s, x) => s + x.contribution, 0);

  const platformLabels = { instagram: 'Instagram', youtube: 'YouTube', facebook: 'Facebook' };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header */}
        <div className="pbi-card p-4 animate-fade-in">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => creatorIndex > 0 && navigate(`/creator/${creators[creatorIndex - 1].id}`)}
                disabled={creatorIndex <= 0}
                className="p-1 rounded hover:bg-secondary text-muted-foreground disabled:opacity-30"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => creatorIndex < creators.length - 1 && navigate(`/creator/${creators[creatorIndex + 1].id}`)}
                disabled={creatorIndex >= creators.length - 1}
                className="p-1 rounded hover:bg-secondary text-muted-foreground disabled:opacity-30"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold" style={{ backgroundColor: creator.color_hex, color: '#1F1F1F' }}>
              {creator.name.charAt(0)}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold text-foreground">{creator.name}</h1>
                <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded">{creator.role}</span>
                <StatusBadge status={creator.status} />
              </div>
              <div className="flex items-center gap-3 mt-1">
                {creator.platforms.instagram && <Instagram size={14} className="pbi-platform-ig" />}
                {creator.platforms.youtube && <Youtube size={14} className="pbi-platform-yt" />}
                {creator.platforms.facebook && <Facebook size={14} className="pbi-platform-fb" />}
                <span className="text-[10px] text-muted-foreground">Last updated: Mar 9, 2026 14:32</span>
              </div>
            </div>

            <div className="text-right relative">
              <div className="pbi-kpi-label">Weighted Score</div>
              <div className={`text-4xl font-bold ${getScoreColor(creator.weightedScore)}`}>
                {creator.weightedScore.toFixed(2)}%
                <button
                  className="ml-1 align-top"
                  onMouseEnter={() => setShowScoreTooltip(true)}
                  onMouseLeave={() => setShowScoreTooltip(false)}
                >
                  <Info size={14} className="text-muted-foreground inline" />
                </button>
              </div>
              {showScoreTooltip && (
                <div className="absolute right-0 top-full mt-1 z-50 bg-popover border border-border rounded p-3 text-left w-72 shadow-xl">
                  <div className="text-[11px] font-semibold text-muted-foreground uppercase mb-2">Score Breakdown</div>
                  {scoreBreakdown.map(s => (
                    <div key={s.platform} className="text-xs text-foreground mb-1">
                      {platformLabels[s.platform]}: {s.er}% × {formatNumber(s.followers)} = {formatNumber(s.contribution)}
                    </div>
                  ))}
                  <div className="border-t border-border mt-2 pt-2 text-xs font-semibold text-primary">
                    Total: {formatNumber(totalContribution)} / {formatNumber(totalFollowers)} = {(totalContribution / totalFollowers).toFixed(2)}%
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Platform KPI Cards */}
        <div className="grid grid-cols-3 gap-3">
          {creator.platforms.instagram && <PlatformKpiCard platform="instagram" data={creator.platforms.instagram} />}
          {creator.platforms.youtube && <PlatformKpiCard platform="youtube" data={creator.platforms.youtube} />}
          {creator.platforms.facebook && <PlatformKpiCard platform="facebook" data={creator.platforms.facebook} />}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-2 gap-3">
          <ChartCard title="Follower Growth (90D)">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={[
                ...creator.platforms.instagram?.sparkline.map((v, i) => ({ d: i, ig: v })) || [],
              ].length ? creator.platforms.instagram?.sparkline.map((v, i) => ({
                d: `D${i + 1}`,
                ig: v,
                yt: creator.platforms.youtube?.sparkline[i],
                fb: creator.platforms.facebook?.sparkline[i],
              })) || [] : []}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0,0%,23%)" />
                <XAxis dataKey="d" tick={{ fontSize: 10, fill: 'hsl(0,0%,63%)' }} />
                <YAxis tick={{ fontSize: 10, fill: 'hsl(0,0%,63%)' }} tickFormatter={formatNumber} />
                <Tooltip {...chartTooltip} formatter={(v: number) => formatNumber(v)} />
                <Line type="monotone" dataKey="ig" name="Instagram" stroke="hsl(340,82%,54%)" strokeWidth={2} dot={false} animationDuration={300} />
                <Line type="monotone" dataKey="yt" name="YouTube" stroke="hsl(0,100%,50%)" strokeWidth={2} dot={false} animationDuration={300} />
                <Line type="monotone" dataKey="fb" name="Facebook" stroke="hsl(214,89%,52%)" strokeWidth={2} dot={false} animationDuration={300} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Weekly Engagement Rate">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={engagementData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0,0%,23%)" />
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: 'hsl(0,0%,63%)' }} />
                <YAxis tick={{ fontSize: 10, fill: 'hsl(0,0%,63%)' }} unit="%" />
                <Tooltip {...chartTooltip} formatter={(v: number) => `${v}%`} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="instagram" name="IG" fill="hsl(340,82%,54%)" radius={[2, 2, 0, 0]} animationDuration={300} />
                <Bar dataKey="youtube" name="YT" fill="hsl(0,100%,50%)" radius={[2, 2, 0, 0]} animationDuration={300} />
                <Bar dataKey="facebook" name="FB" fill="hsl(214,89%,52%)" radius={[2, 2, 0, 0]} animationDuration={300} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Reach & Impressions">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={reachData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0,0%,23%)" />
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: 'hsl(0,0%,63%)' }} />
                <YAxis tick={{ fontSize: 10, fill: 'hsl(0,0%,63%)' }} tickFormatter={formatNumber} />
                <Tooltip {...chartTooltip} formatter={(v: number) => formatNumber(v)} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="reach" name="Reach" stroke="hsl(47,89%,51%)" fill="hsl(47,89%,51%)" fillOpacity={0.15} strokeWidth={2} animationDuration={300} />
                <Area type="monotone" dataKey="impressions" name="Impressions" stroke="hsl(0,0%,63%)" fill="hsl(0,0%,63%)" fillOpacity={0.1} strokeWidth={2} animationDuration={300} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Weighted Score">
            <div className="flex items-center justify-center h-[220px]">
              <div className="text-center">
                <div className={`text-6xl font-bold ${getScoreColor(creator.weightedScore)}`}>
                  {creator.weightedScore.toFixed(2)}%
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                  Σ(engagement_rate × followers) / Σ(all followers)
                </div>
              </div>
            </div>
          </ChartCard>
        </div>

        {/* Content Table */}
        <div className="pbi-card animate-fade-in">
          <div className="pbi-card-header">Recent Content</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left p-3">Title</th>
                  <th className="text-left p-3">Platform</th>
                  <th className="text-right p-3">Views</th>
                  <th className="text-right p-3">Likes</th>
                  <th className="text-right p-3">Engagement</th>
                  <th className="text-right p-3">Published</th>
                </tr>
              </thead>
              <tbody>
                {creatorContent.map(item => (
                  <tr key={item.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                    <td className="p-3 text-foreground font-medium">{item.title}</td>
                    <td className="p-3">
                      <span className={`text-xs font-medium uppercase pbi-platform-${item.platform === 'instagram' ? 'ig' : item.platform === 'youtube' ? 'yt' : 'fb'}`}>
                        {item.platform}
                      </span>
                    </td>
                    <td className="p-3 text-right text-foreground">{formatNumber(item.views)}</td>
                    <td className="p-3 text-right text-foreground">{formatNumber(item.likes)}</td>
                    <td className="p-3 text-right text-primary font-medium">{item.engagementRate}%</td>
                    <td className="p-3 text-right text-muted-foreground">{item.published_at}</td>
                  </tr>
                ))}
                {creatorContent.length === 0 && (
                  <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No content data available</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CreatorProfile;
