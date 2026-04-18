import { useState } from 'react';
import { TrendingUp, DollarSign, Target, MousePointerClick, ShoppingCart, Plus } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Funnel, FunnelChart, LabelList } from 'recharts';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { ChartCard } from '@/components/dashboard/ChartCard';

const spendData = [
  { month: 'Oct', spend: 4200, revenue: 18500 },
  { month: 'Nov', spend: 5100, revenue: 24300 },
  { month: 'Déc', spend: 6800, revenue: 31200 },
  { month: 'Jan', spend: 5900, revenue: 28700 },
  { month: 'Fév', spend: 7200, revenue: 36400 },
  { month: 'Mars', spend: 8100, revenue: 42800 },
];

const channelData = [
  { name: 'Meta Ads', value: 42, color: 'hsl(214, 89%, 52%)' },
  { name: 'Organique IG', value: 28, color: 'hsl(340, 82%, 54%)' },
  { name: 'YouTube', value: 18, color: 'hsl(0, 100%, 50%)' },
  { name: 'TikTok Ads', value: 12, color: 'hsl(180, 100%, 40%)' },
];

const funnelData = [
  { name: 'Impressions', value: 245000, fill: 'hsl(207, 90%, 70%)' },
  { name: 'Clics', value: 18400, fill: 'hsl(207, 90%, 60%)' },
  { name: 'Visites', value: 14200, fill: 'hsl(207, 90%, 50%)' },
  { name: 'Leads', value: 1840, fill: 'hsl(207, 90%, 40%)' },
  { name: 'Conversions', value: 412, fill: 'hsl(207, 90%, 30%)' },
];

const campaigns = [
  { id: 1, name: 'Campagne Printemps 2026', channel: 'Meta Ads', spend: 3200, conv: 142, cpa: 22.5, roas: 4.8, status: 'active' },
  { id: 2, name: 'Lancement nouveau produit', channel: 'YouTube', spend: 2100, conv: 89, cpa: 23.6, roas: 3.9, status: 'active' },
  { id: 3, name: 'Retargeting Q1', channel: 'Meta Ads', spend: 1800, conv: 124, cpa: 14.5, roas: 6.2, status: 'active' },
  { id: 4, name: 'Brand Awareness', channel: 'TikTok Ads', spend: 1000, conv: 38, cpa: 26.3, roas: 2.4, status: 'paused' },
];

const RoiPage = () => {
  const [period, setPeriod] = useState<'30D' | '90D' | '12M'>('90D');
  const totalSpend = spendData.reduce((s, d) => s + d.spend, 0);
  const totalRevenue = spendData.reduce((s, d) => s + d.revenue, 0);
  const roas = (totalRevenue / totalSpend).toFixed(2);

  const tooltipStyle = {
    contentStyle: { backgroundColor: 'hsl(0,0%,100%)', border: '1px solid hsl(210,15%,90%)', borderRadius: 6, fontSize: 12 },
    labelStyle: { color: 'hsl(215,10%,45%)' },
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold">ROI & Conversions</h1>
            <p className="text-sm text-muted-foreground">Suivi des dépenses, conversions et attribution</p>
          </div>
          <button className="flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:opacity-90 self-start">
            <Plus size={16} /> Nouvelle campagne
          </button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <KpiCard label="Dépenses totales" value={`$${totalSpend.toLocaleString()}`} delta={12.4} deltaLabel="vs période précédente" icon={<DollarSign size={20} />} />
          <KpiCard label="Revenus attribués" value={`$${(totalRevenue / 1000).toFixed(1)}K`} delta={28.6} deltaLabel="vs période précédente" icon={<TrendingUp size={20} />} accent />
          <KpiCard label="ROAS" value={`${roas}x`} delta={14.2} deltaLabel="retour sur dépenses" icon={<Target size={20} />} />
          <KpiCard label="Conversions" value="412" delta={18.9} deltaLabel="ce mois" icon={<ShoppingCart size={20} />} />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <ChartCard title="Dépenses vs Revenus" className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={spendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210,15%,90%)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(215,10%,45%)' }} tickFormatter={v => `$${v / 1000}K`} />
                <Tooltip {...tooltipStyle} formatter={(v: number) => `$${v.toLocaleString()}`} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="spend" name="Dépenses" stroke="hsl(0,84%,60%)" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="revenue" name="Revenus" stroke="hsl(152,69%,46%)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Attribution par canal">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={channelData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={80} paddingAngle={2}>
                  {channelData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip {...tooltipStyle} formatter={(v: number) => `${v}%`} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Funnel */}
        <ChartCard title="Funnel de conversion">
          <ResponsiveContainer width="100%" height={240}>
            <FunnelChart>
              <Tooltip {...tooltipStyle} formatter={(v: number) => v.toLocaleString()} />
              <Funnel dataKey="value" data={funnelData} isAnimationActive>
                <LabelList position="right" fill="hsl(215,25%,15%)" stroke="none" dataKey="name" style={{ fontSize: 12, fontWeight: 600 }} />
                <LabelList position="center" fill="white" stroke="none" dataKey="value" formatter={(v: number) => v.toLocaleString()} style={{ fontSize: 11 }} />
              </Funnel>
            </FunnelChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Campaigns table */}
        <div className="pbi-card">
          <div className="pbi-card-header flex items-center justify-between">
            <span>Campagnes actives</span>
            <span className="text-xs text-muted-foreground">{campaigns.length} campagnes</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left p-3">Campagne</th>
                  <th className="text-left p-3">Canal</th>
                  <th className="text-right p-3">Dépense</th>
                  <th className="text-right p-3">Conv.</th>
                  <th className="text-right p-3">CPA</th>
                  <th className="text-right p-3">ROAS</th>
                  <th className="text-center p-3">Statut</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map(c => (
                  <tr key={c.id} className="border-b border-border hover:bg-secondary/50 cursor-pointer">
                    <td className="p-3 font-medium">{c.name}</td>
                    <td className="p-3 text-muted-foreground">{c.channel}</td>
                    <td className="p-3 text-right font-medium">${c.spend.toLocaleString()}</td>
                    <td className="p-3 text-right">{c.conv}</td>
                    <td className="p-3 text-right">${c.cpa.toFixed(2)}</td>
                    <td className={`p-3 text-right font-bold ${c.roas >= 4 ? 'text-success' : c.roas >= 2.5 ? 'text-warning' : 'text-destructive'}`}>
                      {c.roas}x
                    </td>
                    <td className="p-3 text-center">
                      <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded ${
                        c.status === 'active' ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'
                      }`}>
                        {c.status === 'active' ? 'Actif' : 'En pause'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default RoiPage;
