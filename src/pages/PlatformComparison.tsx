import { useState } from 'react';
import { BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, ZAxis, Cell } from 'recharts';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { ChartCard } from '@/components/dashboard/ChartCard';
import { creators, formatNumber, getScoreColor } from '@/data/mockData';

type Platform = 'instagram' | 'youtube' | 'facebook';

const PlatformComparison = () => {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>('instagram');

  const platforms: { key: Platform; label: string; color: string }[] = [
    { key: 'instagram', label: 'Instagram', color: 'hsl(340,82%,54%)' },
    { key: 'youtube', label: 'YouTube', color: 'hsl(0,100%,50%)' },
    { key: 'facebook', label: 'Facebook', color: 'hsl(214,89%,52%)' },
  ];

  const activeCreators = creators.filter(c => !c.is_archived && c.platforms[selectedPlatform]);

  const comparisonData = activeCreators.map(c => {
    const p = c.platforms[selectedPlatform]!;
    return { name: c.name.split(' ')[0], followers: p.followers, engagement: p.engagementRate, reach: p.reach, color: c.color_hex };
  }).sort((a, b) => b.followers - a.followers);

  const engagementBarData = activeCreators.map(c => ({
    name: c.name.split(' ')[0],
    engagement: c.platforms[selectedPlatform]!.engagementRate,
    color: c.color_hex,
  }));

  const scatterData = activeCreators.map(c => {
    const p = c.platforms[selectedPlatform]!;
    return { name: c.name.split(' ')[0], x: p.followers, y: p.engagementRate, z: p.reach, color: c.color_hex };
  });

  const chartTooltip = {
    contentStyle: { backgroundColor: 'hsl(0,0%,18%)', border: '1px solid hsl(0,0%,23%)', borderRadius: 4, fontSize: 12 },
    labelStyle: { color: 'hsl(0,0%,63%)' },
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Platform tabs */}
        <div className="flex gap-1">
          {platforms.map(p => (
            <button
              key={p.key}
              onClick={() => setSelectedPlatform(p.key)}
              className={`px-4 py-2 text-sm font-medium rounded-t transition-colors ${
                selectedPlatform === p.key
                  ? 'bg-card text-foreground border-t-2'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              style={selectedPlatform === p.key ? { borderTopColor: p.color } : {}}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Comparison Table */}
        <div className="pbi-card animate-fade-in">
          <div className="pbi-card-header">Creator Rankings — {platforms.find(p => p.key === selectedPlatform)?.label}</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left p-3">#</th>
                  <th className="text-left p-3">Creator</th>
                  <th className="text-right p-3">Followers</th>
                  <th className="text-right p-3">Engagement</th>
                  <th className="text-right p-3">Reach</th>
                </tr>
              </thead>
              <tbody>
                {comparisonData.map((row, i) => (
                  <tr key={row.name} className="border-b border-border hover:bg-secondary/50 transition-colors">
                    <td className="p-3 text-muted-foreground">{i + 1}</td>
                    <td className="p-3 font-medium text-foreground">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: row.color }} />
                        {row.name}
                      </div>
                    </td>
                    <td className="p-3 text-right text-foreground">{formatNumber(row.followers)}</td>
                    <td className={`p-3 text-right font-medium ${getScoreColor(row.engagement)}`}>{row.engagement}%</td>
                    <td className="p-3 text-right text-foreground">{formatNumber(row.reach)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Engagement Bar Chart */}
          <ChartCard title="Engagement Rate Comparison">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={engagementBarData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0,0%,23%)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'hsl(0,0%,63%)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(0,0%,63%)' }} unit="%" />
                <Tooltip {...chartTooltip} formatter={(v: number) => `${v}%`} />
                <Bar dataKey="engagement" name="Engagement %" radius={[3, 3, 0, 0]} animationDuration={300}>
                  {engagementBarData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Scatter Plot */}
          <ChartCard title="Followers vs Engagement (bubble = reach)">
            <ResponsiveContainer width="100%" height={280}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0,0%,23%)" />
                <XAxis dataKey="x" name="Followers" tick={{ fontSize: 11, fill: 'hsl(0,0%,63%)' }} tickFormatter={formatNumber} />
                <YAxis dataKey="y" name="Engagement" tick={{ fontSize: 11, fill: 'hsl(0,0%,63%)' }} unit="%" />
                <ZAxis dataKey="z" name="Reach" range={[100, 1000]} />
                <Tooltip
                  {...chartTooltip}
                  formatter={(v: number, name: string) => [name === 'Followers' || name === 'Reach' ? formatNumber(v) : `${v}%`, name]}
                  labelFormatter={() => ''}
                />
                <Scatter data={scatterData} animationDuration={300}>
                  {scatterData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PlatformComparison;
