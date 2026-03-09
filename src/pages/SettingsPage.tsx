import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { creators } from '@/data/mockData';
import { Plus, Archive, Instagram, Youtube, Facebook, Check, X } from 'lucide-react';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState<'creators' | 'preferences'>('creators');

  const tabs = [
    { key: 'creators' as const, label: 'Creators' },
    { key: 'preferences' as const, label: 'Preferences' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-4 max-w-4xl">
        <h1 className="text-lg font-semibold text-foreground">Settings</h1>

        <div className="flex gap-1 border-b border-border">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === t.key
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'creators' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{creators.filter(c => !c.is_archived).length} active creators</span>
              <button className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground text-sm font-medium rounded hover:opacity-90 transition-opacity">
                <Plus size={14} /> Add Creator
              </button>
            </div>

            {creators.map(creator => (
              <div key={creator.id} className={`pbi-card p-4 animate-fade-in ${creator.is_archived ? 'opacity-50' : ''}`}>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0" style={{ backgroundColor: creator.color_hex, color: '#1F1F1F' }}>
                    {creator.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-foreground">{creator.name}</div>
                    <div className="text-xs text-muted-foreground">{creator.role}</div>
                  </div>
                  {/* Platform connections */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Instagram size={14} className="pbi-platform-ig" />
                      {creator.platforms.instagram ? (
                        <Check size={12} className="text-success" />
                      ) : (
                        <X size={12} className="text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Youtube size={14} className="pbi-platform-yt" />
                      {creator.platforms.youtube ? (
                        <Check size={12} className="text-success" />
                      ) : (
                        <X size={12} className="text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Facebook size={14} className="pbi-platform-fb" />
                      {creator.platforms.facebook ? (
                        <Check size={12} className="text-success" />
                      ) : (
                        <X size={12} className="text-muted-foreground" />
                      )}
                    </div>
                  </div>
                  <button className="p-1.5 rounded hover:bg-secondary text-muted-foreground" title="Archive creator">
                    <Archive size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'preferences' && (
          <div className="space-y-4">
            <div className="pbi-card p-4 animate-fade-in">
              <div className="text-sm font-medium text-foreground mb-3">Default Date Range</div>
              <div className="flex gap-2">
                {['7D', '30D', '90D'].map(d => (
                  <button key={d} className={`px-3 py-1.5 text-sm rounded transition-colors ${d === '30D' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="pbi-card p-4 animate-fade-in">
              <div className="text-sm font-medium text-foreground mb-3">API Sync Frequency</div>
              <div className="flex gap-2">
                {['Every 6h', 'Daily'].map(d => (
                  <button key={d} className={`px-3 py-1.5 text-sm rounded transition-colors ${d === 'Daily' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="pbi-card p-4 animate-fade-in">
              <div className="text-sm font-medium text-foreground mb-3">Export</div>
              <div className="flex gap-2">
                <button className="px-3 py-1.5 text-sm rounded bg-secondary text-muted-foreground hover:text-foreground transition-colors">
                  Export as PDF
                </button>
                <button className="px-3 py-1.5 text-sm rounded bg-secondary text-muted-foreground hover:text-foreground transition-colors">
                  Export as CSV
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
