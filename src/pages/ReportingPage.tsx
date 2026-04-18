import { useState } from 'react';
import { Download, FileText, Image as ImageIcon, Mail, Calendar, Settings2, Eye, Plus, X, GripVertical } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { creators, formatNumber, getTotalFollowers } from '@/data/mockData';
import { toast } from '@/hooks/use-toast';

interface ReportSection {
  id: string;
  type: 'kpi' | 'chart' | 'table' | 'text';
  title: string;
  enabled: boolean;
}

const ReportingPage = () => {
  const [clientName, setClientName] = useState('Acme Corp');
  const [period, setPeriod] = useState('Mars 2026');
  const [primaryColor, setPrimaryColor] = useState('#2196f3');
  const [logoUrl, setLogoUrl] = useState('');
  const [sections, setSections] = useState<ReportSection[]>([
    { id: '1', type: 'kpi', title: 'KPIs principaux', enabled: true },
    { id: '2', type: 'chart', title: 'Évolution audience', enabled: true },
    { id: '3', type: 'chart', title: 'Engagement par plateforme', enabled: true },
    { id: '4', type: 'table', title: 'Top contenus', enabled: true },
    { id: '5', type: 'text', title: 'Recommandations stratégiques', enabled: false },
  ]);
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleFrequency, setScheduleFrequency] = useState('monthly');
  const [recipientEmail, setRecipientEmail] = useState('');

  const totalFollowers = creators.reduce((sum, c) => sum + getTotalFollowers(c), 0);

  const toggleSection = (id: string) => {
    setSections(prev => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  };

  const removeSection = (id: string) => {
    setSections(prev => prev.filter(s => s.id !== id));
  };

  const handleExport = (format: 'pdf' | 'pptx' | 'csv') => {
    toast({
      title: 'Export en cours',
      description: `Génération du rapport ${format.toUpperCase()} pour ${clientName}…`,
    });
  };

  const handleScheduleSave = () => {
    if (!recipientEmail) {
      toast({ title: 'Email requis', variant: 'destructive' });
      return;
    }
    toast({
      title: 'Planification enregistrée',
      description: `Rapport ${scheduleFrequency} envoyé à ${recipientEmail}`,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-foreground">Reporting client</h1>
            <p className="text-sm text-muted-foreground">Rapports white-label personnalisés et automatisés</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleExport('pdf')}
              className="flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:opacity-90"
            >
              <Download size={16} /> PDF
            </button>
            <button
              onClick={() => handleExport('pptx')}
              className="flex items-center gap-2 px-3 py-2 bg-secondary text-foreground rounded-md text-sm font-medium hover:bg-muted"
            >
              <Download size={16} /> PPTX
            </button>
            <button
              onClick={() => handleExport('csv')}
              className="flex items-center gap-2 px-3 py-2 bg-secondary text-foreground rounded-md text-sm font-medium hover:bg-muted"
            >
              <Download size={16} /> CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Configuration panel */}
          <div className="lg:col-span-1 space-y-4">
            <div className="pbi-card p-4">
              <div className="flex items-center gap-2 mb-3">
                <Settings2 size={16} className="text-primary" />
                <h2 className="font-semibold text-sm">Branding client</h2>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider">Nom du client</label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={e => setClientName(e.target.value)}
                    maxLength={100}
                    className="mt-1 w-full px-3 py-2 bg-secondary border border-border rounded text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider">Période</label>
                  <input
                    type="text"
                    value={period}
                    onChange={e => setPeriod(e.target.value)}
                    maxLength={50}
                    className="mt-1 w-full px-3 py-2 bg-secondary border border-border rounded text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider">Couleur principale</label>
                  <div className="mt-1 flex gap-2">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={e => setPrimaryColor(e.target.value)}
                      className="h-10 w-14 rounded border border-border bg-secondary cursor-pointer"
                    />
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={e => setPrimaryColor(e.target.value)}
                      className="flex-1 px-3 py-2 bg-secondary border border-border rounded text-sm font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider">Logo (URL)</label>
                  <div className="mt-1 flex gap-2">
                    <ImageIcon size={20} className="text-muted-foreground self-center" />
                    <input
                      type="url"
                      value={logoUrl}
                      onChange={e => setLogoUrl(e.target.value)}
                      placeholder="https://…/logo.png"
                      className="flex-1 px-3 py-2 bg-secondary border border-border rounded text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Sections */}
            <div className="pbi-card p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText size={16} className="text-primary" />
                  <h2 className="font-semibold text-sm">Sections du rapport</h2>
                </div>
                <button className="text-xs text-primary hover:underline flex items-center gap-1">
                  <Plus size={12} /> Ajouter
                </button>
              </div>
              <div className="space-y-1.5">
                {sections.map(section => (
                  <div
                    key={section.id}
                    className={`flex items-center gap-2 p-2 rounded border transition-colors ${
                      section.enabled ? 'border-border bg-secondary/50' : 'border-border/50 bg-transparent opacity-60'
                    }`}
                  >
                    <GripVertical size={14} className="text-muted-foreground cursor-grab" />
                    <input
                      type="checkbox"
                      checked={section.enabled}
                      onChange={() => toggleSection(section.id)}
                      className="rounded accent-primary"
                    />
                    <span className="flex-1 text-sm">{section.title}</span>
                    <span className="text-[10px] uppercase text-muted-foreground">{section.type}</span>
                    <button
                      onClick={() => removeSection(section.id)}
                      className="p-1 hover:bg-destructive/10 hover:text-destructive rounded"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Schedule */}
            <div className="pbi-card p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-primary" />
                  <h2 className="font-semibold text-sm">Envoi automatique</h2>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={scheduleEnabled}
                    onChange={e => setScheduleEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-muted peer-checked:bg-primary rounded-full transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-transform peer-checked:after:translate-x-4" />
                </label>
              </div>
              {scheduleEnabled && (
                <div className="space-y-3 animate-fade-in">
                  <div>
                    <label className="text-xs text-muted-foreground uppercase tracking-wider">Fréquence</label>
                    <select
                      value={scheduleFrequency}
                      onChange={e => setScheduleFrequency(e.target.value)}
                      className="mt-1 w-full px-3 py-2 bg-secondary border border-border rounded text-sm"
                    >
                      <option value="weekly">Hebdomadaire</option>
                      <option value="monthly">Mensuelle</option>
                      <option value="quarterly">Trimestrielle</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground uppercase tracking-wider">Destinataire</label>
                    <div className="mt-1 flex gap-2">
                      <Mail size={20} className="text-muted-foreground self-center" />
                      <input
                        type="email"
                        value={recipientEmail}
                        onChange={e => setRecipientEmail(e.target.value)}
                        placeholder="client@exemple.com"
                        className="flex-1 px-3 py-2 bg-secondary border border-border rounded text-sm"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleScheduleSave}
                    className="w-full py-2 bg-primary text-primary-foreground rounded text-sm font-medium hover:opacity-90"
                  >
                    Enregistrer la planification
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Live preview */}
          <div className="lg:col-span-2">
            <div className="pbi-card p-4 sticky top-4">
              <div className="flex items-center gap-2 mb-3 pb-3 border-b border-border">
                <Eye size={16} className="text-primary" />
                <h2 className="font-semibold text-sm">Aperçu du rapport</h2>
                <span className="ml-auto text-xs text-muted-foreground">A4 · 1/4</span>
              </div>
              <div
                className="bg-white rounded shadow-inner border border-border overflow-hidden mx-auto"
                style={{ maxWidth: 600, aspectRatio: '210/297' }}
              >
                {/* Cover */}
                <div className="h-full p-6 md:p-10 flex flex-col">
                  <div className="flex items-center justify-between mb-8">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Logo" className="h-10 object-contain" />
                    ) : (
                      <div
                        className="w-10 h-10 rounded flex items-center justify-center text-white font-bold text-lg"
                        style={{ backgroundColor: primaryColor }}
                      >
                        {clientName.charAt(0)}
                      </div>
                    )}
                    <div className="text-xs text-gray-500">{period}</div>
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div
                      className="text-xs font-semibold uppercase tracking-widest mb-2"
                      style={{ color: primaryColor }}
                    >
                      Rapport de performance
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{clientName}</h1>
                    <div className="text-sm text-gray-500 mb-8">Réseaux sociaux · {period}</div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="border border-gray-200 rounded p-3">
                        <div className="text-[10px] text-gray-500 uppercase">Audience</div>
                        <div className="text-lg font-bold text-gray-900">{formatNumber(totalFollowers)}</div>
                        <div className="text-xs" style={{ color: primaryColor }}>+3.8%</div>
                      </div>
                      <div className="border border-gray-200 rounded p-3">
                        <div className="text-[10px] text-gray-500 uppercase">Engagement</div>
                        <div className="text-lg font-bold text-gray-900">4.2%</div>
                        <div className="text-xs" style={{ color: primaryColor }}>+0.8 pts</div>
                      </div>
                      <div className="border border-gray-200 rounded p-3">
                        <div className="text-[10px] text-gray-500 uppercase">Reach</div>
                        <div className="text-lg font-bold text-gray-900">2.4M</div>
                        <div className="text-xs" style={{ color: primaryColor }}>+12%</div>
                      </div>
                    </div>
                  </div>
                  <div className="text-[10px] text-gray-400 text-center mt-8">
                    Préparé par StreamBox · Confidentiel
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReportingPage;
