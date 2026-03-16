import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { TrendingUp, Lightbulb, Image, Loader2, Sparkles, ArrowUpRight, Instagram, Youtube, Hash, RefreshCw } from 'lucide-react';

type TabKey = 'trends' | 'ideas' | 'thumbnail';

interface Trend {
  title: string;
  description: string;
  platform: string;
  growth: string;
  category: string;
}

interface VideoIdea {
  title: string;
  hook: string;
  format: string;
  estimatedViews: string;
  difficulty: string;
  tags: string[];
}

interface ThumbnailAnalysis {
  score: number;
  strengths: string[];
  improvements: string[];
  tips: string[];
  colorAnalysis: string;
  textReadability: string;
}

const TrendsPage = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('trends');
  const [loading, setLoading] = useState(false);
  const [topic, setTopic] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');

  const [trends, setTrends] = useState<{ trends: Trend[]; insights: string[] } | null>(null);
  const [ideas, setIdeas] = useState<{ ideas: VideoIdea[] } | null>(null);
  const [thumbAnalysis, setThumbAnalysis] = useState<ThumbnailAnalysis | null>(null);

  const fetchAI = async (type: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-trends', {
        body: { type, topic: topic || undefined, thumbnailUrl: thumbnailUrl || undefined },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      if (type === 'trends') setTrends(data);
      else if (type === 'video-ideas') setIdeas(data);
      else if (type === 'thumbnail-analysis') setThumbAnalysis(data);
    } catch (err: any) {
      toast({ title: 'Erreur', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const platformIcon = (p: string) => {
    if (p === 'youtube') return <Youtube size={14} className="text-[hsl(var(--youtube))]" />;
    if (p === 'instagram') return <Instagram size={14} className="text-[hsl(var(--instagram))]" />;
    return <Hash size={14} className="text-primary" />;
  };

  const difficultyColor = (d: string) => {
    if (d === 'easy') return 'bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]';
    if (d === 'medium') return 'bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))]';
    return 'bg-destructive/10 text-destructive';
  };

  const tabs = [
    { key: 'trends' as TabKey, label: 'Tendances', icon: TrendingUp },
    { key: 'ideas' as TabKey, label: 'Idées vidéo', icon: Lightbulb },
    { key: 'thumbnail' as TabKey, label: 'Analyse miniature', icon: Image },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-4 max-w-5xl">
        <div className="flex items-center gap-3">
          <Sparkles size={20} className="text-primary" />
          <h1 className="text-lg font-semibold text-foreground">Tendances & Idées</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-border">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === t.key
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <t.icon size={15} />
              {t.label}
            </button>
          ))}
        </div>

        {/* Search bar */}
        {activeTab !== 'thumbnail' && (
          <div className="flex gap-2">
            <input
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="Thème ou niche (ex: fitness, tech, cuisine...)"
              className="flex-1 px-3 py-2 bg-card border border-border rounded-md text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <button
              onClick={() => fetchAI(activeTab === 'trends' ? 'trends' : 'video-ideas')}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
              Analyser
            </button>
          </div>
        )}

        {activeTab === 'thumbnail' && (
          <div className="flex gap-2">
            <input
              type="url"
              value={thumbnailUrl}
              onChange={e => setThumbnailUrl(e.target.value)}
              placeholder="URL de la miniature YouTube..."
              className="flex-1 px-3 py-2 bg-card border border-border rounded-md text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <button
              onClick={() => fetchAI('thumbnail-analysis')}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Image size={16} />}
              Analyser
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={32} className="animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Analyse IA en cours...</p>
            </div>
          </div>
        )}

        {/* Trends Results */}
        {activeTab === 'trends' && trends && !loading && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {trends.trends.map((t, i) => (
                <div key={i} className="pbi-card p-4 space-y-2 animate-fade-in hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    {platformIcon(t.platform)}
                    <span className="text-xs font-semibold text-[hsl(var(--success))]">{t.growth}</span>
                  </div>
                  <h3 className="font-medium text-foreground text-sm">{t.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2">{t.description}</p>
                  <span className="inline-block text-xs bg-secondary text-muted-foreground px-2 py-0.5 rounded">{t.category}</span>
                </div>
              ))}
            </div>
            {trends.insights.length > 0 && (
              <div className="pbi-card p-4 animate-fade-in">
                <h3 className="text-sm font-medium text-foreground mb-2 flex items-center gap-1.5">
                  <ArrowUpRight size={14} className="text-primary" /> Insights clés
                </h3>
                <ul className="space-y-1.5">
                  {trends.insights.map((ins, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1 shrink-0" />
                      {ins}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Video Ideas Results */}
        {activeTab === 'ideas' && ideas && !loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ideas.ideas.map((idea, i) => (
              <div key={i} className="pbi-card p-4 space-y-3 animate-fade-in hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${difficultyColor(idea.difficulty)}`}>
                    {idea.difficulty === 'easy' ? 'Facile' : idea.difficulty === 'medium' ? 'Moyen' : 'Difficile'}
                  </span>
                  <span className="text-xs text-muted-foreground capitalize bg-secondary px-2 py-0.5 rounded">{idea.format}</span>
                </div>
                <h3 className="font-medium text-foreground text-sm">{idea.title}</h3>
                <p className="text-xs text-muted-foreground italic">« {idea.hook} »</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">📊 ~{idea.estimatedViews} vues</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {idea.tags?.map((tag, j) => (
                    <span key={j} className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded">#{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Thumbnail Analysis Results */}
        {activeTab === 'thumbnail' && thumbAnalysis && !loading && (
          <div className="space-y-3 animate-fade-in">
            {/* Score */}
            <div className="pbi-card p-4 flex items-center gap-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold border-4 ${
                thumbAnalysis.score >= 70 ? 'border-[hsl(var(--success))] text-[hsl(var(--success))]' :
                thumbAnalysis.score >= 40 ? 'border-[hsl(var(--warning))] text-[hsl(var(--warning))]' :
                'border-destructive text-destructive'
              }`}>
                {thumbAnalysis.score}
              </div>
              <div>
                <h3 className="font-medium text-foreground">Score de miniature</h3>
                <p className="text-xs text-muted-foreground">
                  {thumbAnalysis.score >= 70 ? 'Bonne miniature !' : thumbAnalysis.score >= 40 ? 'Peut être améliorée' : 'Nécessite des améliorations'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="pbi-card p-4">
                <h4 className="text-sm font-medium text-[hsl(var(--success))] mb-2">✅ Points forts</h4>
                <ul className="space-y-1">
                  {thumbAnalysis.strengths.map((s, i) => (
                    <li key={i} className="text-xs text-muted-foreground">{s}</li>
                  ))}
                </ul>
              </div>
              <div className="pbi-card p-4">
                <h4 className="text-sm font-medium text-destructive mb-2">⚠️ Améliorations</h4>
                <ul className="space-y-1">
                  {thumbAnalysis.improvements.map((s, i) => (
                    <li key={i} className="text-xs text-muted-foreground">{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pbi-card p-4">
              <h4 className="text-sm font-medium text-foreground mb-2">💡 Conseils</h4>
              <ul className="space-y-1.5">
                {thumbAnalysis.tips.map((t, i) => (
                  <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1 shrink-0" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="pbi-card p-4">
                <h4 className="text-xs font-medium text-muted-foreground uppercase mb-1">Analyse des couleurs</h4>
                <p className="text-sm text-foreground">{thumbAnalysis.colorAnalysis}</p>
              </div>
              <div className="pbi-card p-4">
                <h4 className="text-xs font-medium text-muted-foreground uppercase mb-1">Lisibilité du texte</h4>
                <p className="text-sm text-foreground">{thumbAnalysis.textReadability}</p>
              </div>
            </div>
          </div>
        )}

        {/* Empty states */}
        {!loading && activeTab === 'trends' && !trends && (
          <div className="text-center py-12 text-muted-foreground">
            <TrendingUp size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">Entrez un thème et cliquez sur Analyser pour découvrir les tendances</p>
          </div>
        )}
        {!loading && activeTab === 'ideas' && !ideas && (
          <div className="text-center py-12 text-muted-foreground">
            <Lightbulb size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">Entrez une niche pour générer des idées de vidéos</p>
          </div>
        )}
        {!loading && activeTab === 'thumbnail' && !thumbAnalysis && (
          <div className="text-center py-12 text-muted-foreground">
            <Image size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">Collez l'URL d'une miniature pour l'analyser</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TrendsPage;
