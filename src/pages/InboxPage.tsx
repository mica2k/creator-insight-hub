import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Instagram, Youtube, Facebook, Search, Filter, Star, Clock, CheckCircle, MessageSquare, Heart, AtSign, Send, MoreHorizontal, Tag, User } from 'lucide-react';
import { creators } from '@/data/mockData';

type MessageType = 'dm' | 'comment' | 'mention';
type Platform = 'instagram' | 'youtube' | 'facebook';
type MessageStatus = 'new' | 'pending' | 'resolved';

interface InboxMessage {
  id: string;
  type: MessageType;
  platform: Platform;
  author: string;
  authorAvatar: string;
  content: string;
  postTitle?: string;
  timestamp: string;
  status: MessageStatus;
  assignedTo?: string;
  starred: boolean;
  sentiment: 'positive' | 'neutral' | 'negative';
}

const platformIcons = { instagram: Instagram, youtube: Youtube, facebook: Facebook };
const typeIcons = { dm: MessageSquare, comment: MessageSquare, mention: AtSign };
const typeLabels = { dm: 'Message', comment: 'Commentaire', mention: 'Mention' };

const mockMessages: InboxMessage[] = [
  { id: '1', type: 'dm', platform: 'instagram', author: 'julie_design', authorAvatar: '', content: 'Salut ! J\'adore votre dernier contenu. On pourrait collaborer ?', timestamp: '2026-03-21T09:30:00', status: 'new', starred: false, sentiment: 'positive' },
  { id: '2', type: 'comment', platform: 'youtube', author: 'TechFan2026', authorAvatar: '', content: 'Vidéo incroyable ! Quand sort la partie 2 ?', postTitle: 'The Future of AI in Media', timestamp: '2026-03-21T08:45:00', status: 'new', starred: true, sentiment: 'positive' },
  { id: '3', type: 'mention', platform: 'instagram', author: 'startup_daily', authorAvatar: '', content: '@streambox a encore frappé fort avec cette analyse 🔥', timestamp: '2026-03-21T07:20:00', status: 'pending', assignedTo: '1', starred: false, sentiment: 'positive' },
  { id: '4', type: 'comment', platform: 'facebook', author: 'Marc Dupont', authorAvatar: '', content: 'Je ne suis pas d\'accord avec votre point de vue sur ce sujet...', postTitle: 'Weekly roundup #12', timestamp: '2026-03-20T22:10:00', status: 'pending', starred: false, sentiment: 'negative' },
  { id: '5', type: 'dm', platform: 'facebook', author: 'Agence Média Plus', authorAvatar: '', content: 'Bonjour, nous aimerions discuter d\'un partenariat pour Q2 2026.', timestamp: '2026-03-20T18:00:00', status: 'new', starred: true, sentiment: 'neutral' },
  { id: '6', type: 'comment', platform: 'instagram', author: 'photo_lover', authorAvatar: '', content: 'Les couleurs sont magnifiques ! Quel filtre utilisez-vous ?', postTitle: 'Behind the scenes ep. 42', timestamp: '2026-03-20T16:30:00', status: 'resolved', starred: false, sentiment: 'positive' },
  { id: '7', type: 'mention', platform: 'youtube', author: 'CreatorInsights', authorAvatar: '', content: 'Comme le montre @StreamBox dans leur dernière vidéo...', timestamp: '2026-03-20T14:00:00', status: 'resolved', starred: false, sentiment: 'neutral' },
  { id: '8', type: 'dm', platform: 'instagram', author: 'fashion_brand_co', authorAvatar: '', content: 'On vous propose un placement produit pour notre nouvelle collection. Budget: 5000€. Intéressé(e) ?', timestamp: '2026-03-20T11:00:00', status: 'pending', assignedTo: '2', starred: true, sentiment: 'positive' },
  { id: '9', type: 'comment', platform: 'youtube', author: 'SkepticalViewer', authorAvatar: '', content: 'Source ? Je ne trouve aucune référence pour vos chiffres.', postTitle: 'Deep Dive: Creator Economy', timestamp: '2026-03-19T20:00:00', status: 'new', starred: false, sentiment: 'negative' },
  { id: '10', type: 'comment', platform: 'instagram', author: 'chris_music', authorAvatar: '', content: '🎵 La musique de fond est parfaite, c\'est quoi ?', postTitle: 'Studio tour 2026', timestamp: '2026-03-19T15:30:00', status: 'resolved', starred: false, sentiment: 'neutral' },
];

const savedReplies = [
  { id: '1', label: 'Remerciement', text: 'Merci beaucoup pour votre message ! Nous apprécions votre soutien. 🙏' },
  { id: '2', label: 'Collab', text: 'Merci pour votre intérêt ! Envoyez-nous un email à collab@streambox.com avec les détails de votre proposition.' },
  { id: '3', label: 'Bientôt', text: 'Bonne question ! Restez connecté, on prépare du nouveau contenu très bientôt. 🚀' },
];

const InboxPage = () => {
  const [messages, setMessages] = useState(mockMessages);
  const [selectedMsg, setSelectedMsg] = useState<InboxMessage | null>(mockMessages[0]);
  const [filterType, setFilterType] = useState<MessageType | 'all'>('all');
  const [filterPlatform, setFilterPlatform] = useState<Platform | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<MessageStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [replyText, setReplyText] = useState('');
  const [showSavedReplies, setShowSavedReplies] = useState(false);

  const filtered = messages.filter(m => {
    if (filterType !== 'all' && m.type !== filterType) return false;
    if (filterPlatform !== 'all' && m.platform !== filterPlatform) return false;
    if (filterStatus !== 'all' && m.status !== filterStatus) return false;
    if (searchQuery && !m.content.toLowerCase().includes(searchQuery.toLowerCase()) && !m.author.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const newCount = messages.filter(m => m.status === 'new').length;
  const pendingCount = messages.filter(m => m.status === 'pending').length;

  const toggleStar = (id: string) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, starred: !m.starred } : m));
  };

  const updateStatus = (id: string, status: MessageStatus) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, status } : m));
    if (selectedMsg?.id === id) setSelectedMsg(prev => prev ? { ...prev, status } : null);
  };

  const assignTo = (msgId: string, creatorId: string) => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, assignedTo: creatorId, status: 'pending' } : m));
  };

  const timeSince = (ts: string) => {
    const diff = Date.now() - new Date(ts).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    return `${Math.floor(hours / 24)}j`;
  };

  const sentimentColor = (s: string) => s === 'positive' ? 'text-success' : s === 'negative' ? 'text-decline' : 'text-muted-foreground';

  return (
    <DashboardLayout>
      <div className="flex h-[calc(100vh-7rem)] gap-0 animate-fade-in">
        {/* Left: Message List */}
        <div className="w-[380px] flex flex-col border-r border-border bg-card rounded-l-lg shrink-0">
          {/* Inbox Header */}
          <div className="px-4 py-3 border-b border-border">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-base font-bold text-foreground">Inbox</h1>
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded-full bg-primary/15 text-primary font-semibold">{newCount} nouveau{newCount > 1 ? 'x' : ''}</span>
                <span className="px-2 py-0.5 rounded-full bg-warning/15 text-warning font-semibold">{pendingCount} en attente</span>
              </div>
            </div>
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Rechercher..."
                className="w-full pl-8 pr-3 py-1.5 bg-secondary border border-border rounded text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="px-3 py-2 border-b border-border flex items-center gap-1.5 flex-wrap">
            {(['all', 'dm', 'comment', 'mention'] as const).map(t => (
              <button key={t} onClick={() => setFilterType(t)} className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${filterType === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary'}`}>
                {t === 'all' ? 'Tous' : typeLabels[t]}
              </button>
            ))}
            <div className="w-px h-4 bg-border mx-1" />
            {(['all', 'instagram', 'youtube', 'facebook'] as const).map(p => {
              const Icon = p === 'all' ? Filter : platformIcons[p];
              return (
                <button key={p} onClick={() => setFilterPlatform(p)} className={`p-1 rounded transition-colors ${filterPlatform === p ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary'}`}>
                  <Icon size={14} />
                </button>
              );
            })}
            <div className="w-px h-4 bg-border mx-1" />
            {(['all', 'new', 'pending', 'resolved'] as const).map(s => (
              <button key={s} onClick={() => setFilterStatus(s)} className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${filterStatus === s ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary'}`}>
                {s === 'all' ? '●' : s === 'new' ? '🔵' : s === 'pending' ? '🟡' : '✅'}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-auto">
            {filtered.map(msg => {
              const PIcon = platformIcons[msg.platform];
              const TIcon = typeIcons[msg.type];
              return (
                <div
                  key={msg.id}
                  onClick={() => setSelectedMsg(msg)}
                  className={`px-3 py-2.5 border-b border-border cursor-pointer transition-colors ${selectedMsg?.id === msg.id ? 'bg-primary/8' : 'hover:bg-secondary/50'} ${msg.status === 'new' ? 'border-l-2 border-l-primary' : ''}`}
                >
                  <div className="flex items-start gap-2">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0 mt-0.5">
                      {msg.author.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-sm font-semibold text-foreground truncate">{msg.author}</span>
                        <PIcon size={12} className={`pbi-platform-${msg.platform === 'instagram' ? 'ig' : msg.platform === 'youtube' ? 'yt' : 'fb'}`} />
                        <TIcon size={11} className="text-muted-foreground" />
                        <span className="ml-auto text-[10px] text-muted-foreground shrink-0">{timeSince(msg.timestamp)}</span>
                      </div>
                      {msg.postTitle && <div className="text-[10px] text-muted-foreground mb-0.5 truncate">Re: {msg.postTitle}</div>}
                      <p className="text-xs text-muted-foreground truncate">{msg.content}</p>
                    </div>
                    <button onClick={e => { e.stopPropagation(); toggleStar(msg.id); }} className="shrink-0 mt-0.5">
                      <Star size={13} className={msg.starred ? 'fill-warning text-warning' : 'text-muted-foreground/30'} />
                    </button>
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="p-8 text-center text-sm text-muted-foreground">Aucun message trouvé</div>
            )}
          </div>
        </div>

        {/* Right: Message Detail */}
        <div className="flex-1 flex flex-col bg-card rounded-r-lg">
          {selectedMsg ? (
            <>
              <div className="px-5 py-3 border-b border-border flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground">
                  {selectedMsg.author.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">{selectedMsg.author}</span>
                    {(() => { const I = platformIcons[selectedMsg.platform]; return <I size={14} className={`pbi-platform-${selectedMsg.platform === 'instagram' ? 'ig' : selectedMsg.platform === 'youtube' ? 'yt' : 'fb'}`} />; })()}
                    <span className={`text-[11px] font-medium ${sentimentColor(selectedMsg.sentiment)}`}>
                      {selectedMsg.sentiment === 'positive' ? '😊 Positif' : selectedMsg.sentiment === 'negative' ? '😠 Négatif' : '😐 Neutre'}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {typeLabels[selectedMsg.type]} • {new Date(selectedMsg.timestamp).toLocaleString('fr-FR')}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <select
                    value={selectedMsg.status}
                    onChange={e => updateStatus(selectedMsg.id, e.target.value as MessageStatus)}
                    className="text-xs px-2 py-1 bg-secondary border border-border rounded text-foreground"
                  >
                    <option value="new">🔵 Nouveau</option>
                    <option value="pending">🟡 En attente</option>
                    <option value="resolved">✅ Résolu</option>
                  </select>
                  <select
                    value={selectedMsg.assignedTo || ''}
                    onChange={e => assignTo(selectedMsg.id, e.target.value)}
                    className="text-xs px-2 py-1 bg-secondary border border-border rounded text-foreground"
                  >
                    <option value="">Assigner à...</option>
                    {creators.filter(c => !c.is_archived).map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Message Content */}
              <div className="flex-1 overflow-auto p-5">
                {selectedMsg.postTitle && (
                  <div className="mb-3 px-3 py-2 bg-secondary/50 rounded border border-border text-xs text-muted-foreground">
                    📎 Sur : <span className="font-medium text-foreground">{selectedMsg.postTitle}</span>
                  </div>
                )}
                <div className="bg-secondary/30 rounded-lg p-4 max-w-md">
                  <p className="text-sm text-foreground leading-relaxed">{selectedMsg.content}</p>
                  <div className="mt-2 text-[10px] text-muted-foreground">{new Date(selectedMsg.timestamp).toLocaleString('fr-FR')}</div>
                </div>
              </div>

              {/* Reply */}
              <div className="border-t border-border p-3">
                <div className="flex items-center gap-1 mb-2">
                  <button
                    onClick={() => setShowSavedReplies(!showSavedReplies)}
                    className="text-[11px] px-2 py-1 rounded bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                  >
                    💬 Réponses rapides
                  </button>
                  {showSavedReplies && savedReplies.map(r => (
                    <button
                      key={r.id}
                      onClick={() => { setReplyText(r.text); setShowSavedReplies(false); }}
                      className="text-[11px] px-2 py-1 rounded bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <textarea
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    placeholder="Répondre..."
                    rows={2}
                    className="flex-1 px-3 py-2 bg-secondary border border-border rounded text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 resize-none"
                  />
                  <button className="px-4 py-2 bg-primary text-primary-foreground rounded font-semibold text-sm hover:opacity-90 transition-opacity self-end">
                    <Send size={14} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
              Sélectionnez un message pour le consulter
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default InboxPage;
