import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { ChevronLeft, ChevronRight, Plus, Instagram, Youtube, Facebook, Clock, Send, X, Image } from 'lucide-react';
import { contentItems, creators } from '@/data/mockData';
import { toast } from '@/hooks/use-toast';

interface ScheduledPost {
  id: string;
  date: string;
  time: string;
  platform: 'instagram' | 'youtube' | 'facebook';
  creatorId: string;
  caption: string;
  status: 'draft' | 'scheduled' | 'published';
}

const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

const platformIcons = {
  instagram: Instagram,
  youtube: Youtube,
  facebook: Facebook,
};

const platformClasses = {
  instagram: 'pbi-platform-ig',
  youtube: 'pbi-platform-yt',
  facebook: 'pbi-platform-fb',
};

const platformBgClasses = {
  instagram: 'bg-[hsl(340,82%,54%)]',
  youtube: 'bg-[hsl(0,100%,50%)]',
  facebook: 'bg-[hsl(214,89%,52%)]',
};

const ContentCalendar = () => {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [showComposer, setShowComposer] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Compose form state
  const [composeCaption, setComposeCaption] = useState('');
  const [composePlatforms, setComposePlatforms] = useState<('instagram' | 'youtube' | 'facebook')[]>([]);
  const [composeCreator, setComposeCreator] = useState(creators[0]?.id || '');
  const [composeTime, setComposeTime] = useState('12:00');

  // Mock scheduled posts
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([
    { id: 's1', date: '2026-03-10', time: '10:00', platform: 'instagram', creatorId: '1', caption: 'Behind the scenes ep. 43 🎬', status: 'scheduled' },
    { id: 's2', date: '2026-03-12', time: '14:00', platform: 'youtube', creatorId: '1', caption: 'New video: AI Trends 2026', status: 'scheduled' },
    { id: 's3', date: '2026-03-15', time: '09:00', platform: 'facebook', creatorId: '2', caption: 'Weekly recap + Q&A', status: 'draft' },
    { id: 's4', date: '2026-03-18', time: '16:00', platform: 'instagram', creatorId: '2', caption: 'Reel: Top 5 tips for creators', status: 'scheduled' },
    { id: 's5', date: '2026-03-20', time: '11:00', platform: 'youtube', creatorId: '3', caption: 'Podcast episode #34', status: 'draft' },
  ]);

  // Published content from mock data mapped to calendar
  const publishedEvents = contentItems.map(item => ({
    id: item.id,
    date: item.published_at,
    platform: item.platform,
    creatorId: item.creatorId,
    caption: item.title,
    status: 'published' as const,
  }));

  const allEvents = [
    ...publishedEvents.map(e => ({ ...e, time: '00:00' })),
    ...scheduledPosts,
  ];

  const getDaysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (month: number, year: number) => {
    const day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1; // Monday = 0
  };

  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const firstDay = getFirstDayOfMonth(currentMonth, currentYear);

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); }
    else setCurrentMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); }
    else setCurrentMonth(m => m + 1);
  };

  const formatDate = (day: number) => {
    const m = String(currentMonth + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${currentYear}-${m}-${d}`;
  };

  const getEventsForDay = (day: number) => {
    const dateStr = formatDate(day);
    return allEvents.filter(e => e.date === dateStr);
  };

  const openComposer = (dateStr?: string) => {
    setSelectedDate(dateStr || formatDate(today.getDate()));
    setComposeCaption('');
    setComposePlatforms([]);
    setComposeCreator(creators[0]?.id || '');
    setComposeTime('12:00');
    setShowComposer(true);
  };

  const togglePlatform = (p: 'instagram' | 'youtube' | 'facebook') => {
    setComposePlatforms(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);
  };

  const handleSchedule = () => {
    if (!composeCaption.trim() || composePlatforms.length === 0 || !selectedDate) {
      toast({ title: 'Erreur', description: 'Remplissez tous les champs et sélectionnez au moins une plateforme.', variant: 'destructive' });
      return;
    }
    const newPosts: ScheduledPost[] = composePlatforms.map(p => ({
      id: `new-${Date.now()}-${p}`,
      date: selectedDate,
      time: composeTime,
      platform: p,
      creatorId: composeCreator,
      caption: composeCaption,
      status: 'scheduled' as const,
    }));
    setScheduledPosts(prev => [...prev, ...newPosts]);
    setShowComposer(false);
    toast({ title: 'Post programmé !', description: `${composePlatforms.length} post(s) programmé(s) pour le ${selectedDate}` });
  };

  const handlePublishNow = () => {
    if (!composeCaption.trim() || composePlatforms.length === 0) {
      toast({ title: 'Erreur', description: 'Remplissez tous les champs.', variant: 'destructive' });
      return;
    }
    toast({
      title: 'Publication en cours...',
      description: 'Connectez vos APIs pour publier directement. Pour l\'instant, le post est programmé.',
    });
    handleSchedule();
  };

  const isToday = (day: number) => {
    return day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={prevMonth} className="p-1.5 rounded hover:bg-secondary text-muted-foreground"><ChevronLeft size={18} /></button>
            <h1 className="text-lg font-semibold text-foreground min-w-[200px] text-center">
              {MONTHS[currentMonth]} {currentYear}
            </h1>
            <button onClick={nextMonth} className="p-1.5 rounded hover:bg-secondary text-muted-foreground"><ChevronRight size={18} /></button>
          </div>
          <button
            onClick={() => openComposer()}
            className="flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-md hover:opacity-90 transition-opacity"
          >
            <Plus size={16} /> Nouveau post
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="pbi-card overflow-hidden animate-fade-in">
          {/* Day headers */}
          <div className="grid grid-cols-7 border-b border-border">
            {DAYS.map(d => (
              <div key={d} className="px-2 py-2 text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar cells */}
          <div className="grid grid-cols-7">
            {/* Empty cells for days before month starts */}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[100px] border-r border-b border-border bg-secondary/20" />
            ))}

            {/* Days of month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const events = getEventsForDay(day);
              const dateStr = formatDate(day);

              return (
                <div
                  key={day}
                  className={`min-h-[100px] border-r border-b border-border p-1 cursor-pointer hover:bg-secondary/30 transition-colors ${isToday(day) ? 'bg-primary/5' : ''}`}
                  onClick={() => openComposer(dateStr)}
                >
                  <div className={`text-xs font-medium mb-1 px-1 ${isToday(day) ? 'text-primary font-bold' : 'text-muted-foreground'}`}>
                    {day}
                  </div>
                  <div className="space-y-0.5">
                    {events.slice(0, 3).map(event => {
                      const Icon = platformIcons[event.platform];
                      return (
                        <div
                          key={event.id}
                          className={`flex items-center gap-1 px-1 py-0.5 rounded text-[10px] truncate ${
                            event.status === 'published' ? 'bg-success/15 text-success' :
                            event.status === 'scheduled' ? 'bg-primary/15 text-primary' :
                            'bg-muted text-muted-foreground'
                          }`}
                          onClick={e => e.stopPropagation()}
                        >
                          <Icon size={10} className={platformClasses[event.platform]} />
                          <span className="truncate">{event.caption}</span>
                        </div>
                      );
                    })}
                    {events.length > 3 && (
                      <div className="text-[10px] text-muted-foreground px-1">+{events.length - 3} de plus</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm bg-success/30" /> Publié</div>
          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm bg-primary/30" /> Programmé</div>
          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm bg-muted" /> Brouillon</div>
        </div>
      </div>

      {/* Composer Modal */}
      {showComposer && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowComposer(false)}>
          <div className="bg-card border border-border rounded-lg w-full max-w-lg shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-3 border-b border-border">
              <h2 className="font-semibold text-foreground">Nouveau post</h2>
              <button onClick={() => setShowComposer(false)} className="p-1 rounded hover:bg-secondary text-muted-foreground">
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Creator select */}
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Créateur</label>
                <select
                  value={composeCreator}
                  onChange={e => setComposeCreator(e.target.value)}
                  className="mt-1 w-full px-3 py-2 bg-secondary border border-border rounded-md text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {creators.filter(c => !c.is_archived).map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Platforms */}
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Plateformes</label>
                <div className="flex gap-2 mt-1">
                  {(['instagram', 'youtube', 'facebook'] as const).map(p => {
                    const Icon = platformIcons[p];
                    const selected = composePlatforms.includes(p);
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => togglePlatform(p)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors border ${
                          selected ? `${platformBgClasses[p]} text-white border-transparent` : 'border-border text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <Icon size={16} />
                        {p.charAt(0).toUpperCase() + p.slice(1)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Date</label>
                  <input
                    type="date"
                    value={selectedDate || ''}
                    onChange={e => setSelectedDate(e.target.value)}
                    className="mt-1 w-full px-3 py-2 bg-secondary border border-border rounded-md text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Heure</label>
                  <input
                    type="time"
                    value={composeTime}
                    onChange={e => setComposeTime(e.target.value)}
                    className="mt-1 w-full px-3 py-2 bg-secondary border border-border rounded-md text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>

              {/* Caption */}
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Contenu</label>
                <textarea
                  value={composeCaption}
                  onChange={e => setComposeCaption(e.target.value)}
                  rows={4}
                  className="mt-1 w-full px-3 py-2 bg-secondary border border-border rounded-md text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                  placeholder="Écrivez votre post ici..."
                />
              </div>

              {/* Media upload placeholder */}
              <div className="border-2 border-dashed border-border rounded-md p-4 text-center cursor-pointer hover:border-primary/50 transition-colors">
                <Image size={20} className="mx-auto text-muted-foreground mb-1" />
                <p className="text-xs text-muted-foreground">Glissez une image ou cliquez pour ajouter un média</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 px-5 py-3 border-t border-border">
              <button
                onClick={handleSchedule}
                className="flex items-center gap-1.5 px-4 py-2 bg-secondary text-foreground text-sm font-medium rounded-md hover:bg-muted transition-colors"
              >
                <Clock size={14} /> Programmer
              </button>
              <button
                onClick={handlePublishNow}
                className="flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-md hover:opacity-90 transition-opacity ml-auto"
              >
                <Send size={14} /> Publier maintenant
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ContentCalendar;
