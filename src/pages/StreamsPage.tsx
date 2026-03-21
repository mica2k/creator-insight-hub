import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Plus, X, Instagram, Youtube, Facebook, Heart, MessageSquare, Share2, Eye, Clock, Grip } from 'lucide-react';

type Platform = 'instagram' | 'youtube' | 'facebook';
type StreamType = 'feed' | 'mentions' | 'hashtag' | 'scheduled';

interface Stream {
  id: string;
  title: string;
  platform: Platform;
  type: StreamType;
  query?: string;
}

interface StreamPost {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  likes: number;
  comments: number;
  shares: number;
  views?: number;
  imageUrl?: string;
}

const platformIcons = { instagram: Instagram, youtube: Youtube, facebook: Facebook };
const platformClasses = { instagram: 'pbi-platform-ig', youtube: 'pbi-platform-yt', facebook: 'pbi-platform-fb' };

const generatePosts = (streamId: string): StreamPost[] => {
  const posts: Record<string, StreamPost[]> = {
    's1': [
      { id: 'p1', author: 'StreamBox', content: 'Behind the scenes ep. 42 🎬 Découvrez les coulisses de notre dernier tournage !', timestamp: '2026-03-21T09:00:00', likes: 3200, comments: 890, shares: 234, views: 45000 },
      { id: 'p2', author: 'StreamBox', content: 'Q&A avec nos listeners préférés 🎧 Vos questions, nos réponses', timestamp: '2026-03-20T14:00:00', likes: 1800, comments: 456, shares: 120, views: 23000 },
      { id: 'p3', author: 'StreamBox', content: '5 tendances IA à surveiller en 2026 📊 Thread complet ⬇️', timestamp: '2026-03-19T10:00:00', likes: 5600, comments: 1200, shares: 890, views: 78000 },
    ],
    's2': [
      { id: 'p4', author: '@startup_daily', content: '@streambox a encore frappé fort avec cette analyse 🔥', timestamp: '2026-03-21T07:20:00', likes: 450, comments: 23, shares: 67 },
      { id: 'p5', author: '@tech_news_fr', content: 'Excellent thread de @streambox sur les tendances créateur', timestamp: '2026-03-20T18:00:00', likes: 890, comments: 45, shares: 123 },
      { id: 'p6', author: '@julie_design', content: 'Inspirée par le dernier post de @streambox 🎨', timestamp: '2026-03-20T12:00:00', likes: 234, comments: 12, shares: 34 },
    ],
    's3': [
      { id: 'p7', author: 'StreamBox', content: 'The Future of AI in Media - Notre dernière vidéo est en ligne !', timestamp: '2026-03-21T08:00:00', likes: 12000, comments: 4500, shares: 2300, views: 234000 },
      { id: 'p8', author: 'StreamBox', content: 'Interview: Tech Leaders 2026 - Épisode complet disponible', timestamp: '2026-03-19T16:00:00', likes: 9800, comments: 3200, shares: 1800, views: 189000 },
    ],
    's4': [
      { id: 'p9', author: '#creatoreconomy', content: 'Le marché des créateurs atteint 250 milliards $ en 2026 📈', timestamp: '2026-03-21T06:00:00', likes: 15000, comments: 2300, shares: 4500 },
      { id: 'p10', author: '#creatoreconomy', content: 'Les micro-créateurs génèrent 3x plus d\'engagement', timestamp: '2026-03-20T20:00:00', likes: 8900, comments: 1200, shares: 2100 },
      { id: 'p11', author: '#creatoreconomy', content: 'Rapport : 67% des marques augmentent leur budget influenceur', timestamp: '2026-03-20T10:00:00', likes: 6700, comments: 890, shares: 1500 },
    ],
    's5': [
      { id: 'p12', author: 'StreamBox', content: '📅 Programmé pour demain 10h : Behind the scenes ep. 43', timestamp: '2026-03-22T10:00:00', likes: 0, comments: 0, shares: 0 },
      { id: 'p13', author: 'StreamBox', content: '📅 Programmé pour 23 mars : New video: AI Trends 2026', timestamp: '2026-03-23T14:00:00', likes: 0, comments: 0, shares: 0 },
    ],
  };
  return posts[streamId] || [];
};

const formatNum = (n: number) => n >= 1000 ? (n / 1000).toFixed(1) + 'K' : n.toString();
const timeSince = (ts: string) => {
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 0) return 'Programmé';
  if (mins < 60) return `${mins}min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}j`;
};

const StreamsPage = () => {
  const [streams, setStreams] = useState<Stream[]>([
    { id: 's1', title: 'Feed Instagram', platform: 'instagram', type: 'feed' },
    { id: 's2', title: 'Mentions IG', platform: 'instagram', type: 'mentions' },
    { id: 's3', title: 'Feed YouTube', platform: 'youtube', type: 'feed' },
    { id: 's4', title: '#creatoreconomy', platform: 'instagram', type: 'hashtag', query: 'creatoreconomy' },
    { id: 's5', title: 'Programmés', platform: 'instagram', type: 'scheduled' },
  ]);

  const [showAddStream, setShowAddStream] = useState(false);
  const [newStreamPlatform, setNewStreamPlatform] = useState<Platform>('instagram');
  const [newStreamType, setNewStreamType] = useState<StreamType>('feed');
  const [newStreamQuery, setNewStreamQuery] = useState('');

  const addStream = () => {
    const title = newStreamType === 'hashtag' ? `#${newStreamQuery}` :
      newStreamType === 'feed' ? `Feed ${newStreamPlatform}` :
      newStreamType === 'mentions' ? `Mentions ${newStreamPlatform}` : `Programmés ${newStreamPlatform}`;
    setStreams(prev => [...prev, { id: `s-${Date.now()}`, title, platform: newStreamPlatform, type: newStreamType, query: newStreamQuery }]);
    setShowAddStream(false);
    setNewStreamQuery('');
  };

  const removeStream = (id: string) => setStreams(prev => prev.filter(s => s.id !== id));

  return (
    <DashboardLayout>
      <div className="space-y-3 animate-fade-in">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-foreground">Streams</h1>
          <button onClick={() => setShowAddStream(true)} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground text-sm font-semibold rounded hover:opacity-90 transition-opacity">
            <Plus size={14} /> Ajouter un stream
          </button>
        </div>

        {/* Streams Container - horizontal scroll */}
        <div className="flex gap-3 overflow-x-auto pb-2" style={{ minHeight: 'calc(100vh - 10rem)' }}>
          {streams.map(stream => {
            const PIcon = platformIcons[stream.platform];
            const posts = generatePosts(stream.id);
            return (
              <div key={stream.id} className="w-[320px] shrink-0 flex flex-col bg-card border border-border rounded-lg">
                {/* Stream Header */}
                <div className="px-3 py-2 border-b border-border flex items-center gap-2">
                  <Grip size={12} className="text-muted-foreground/50 cursor-grab" />
                  <PIcon size={14} className={platformClasses[stream.platform]} />
                  <span className="text-sm font-semibold text-foreground flex-1 truncate">{stream.title}</span>
                  <button onClick={() => removeStream(stream.id)} className="p-0.5 rounded hover:bg-secondary text-muted-foreground">
                    <X size={13} />
                  </button>
                </div>

                {/* Posts */}
                <div className="flex-1 overflow-auto p-2 space-y-2">
                  {posts.map(post => (
                    <div key={post.id} className="p-3 bg-secondary/30 rounded-lg border border-border/50 hover:border-primary/30 transition-colors">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground">
                          {post.author.replace('@', '').charAt(0).toUpperCase()}
                        </div>
                        <span className="text-xs font-semibold text-foreground truncate flex-1">{post.author}</span>
                        <span className="text-[10px] text-muted-foreground shrink-0 flex items-center gap-0.5">
                          <Clock size={9} /> {timeSince(post.timestamp)}
                        </span>
                      </div>
                      <p className="text-xs text-foreground/80 leading-relaxed mb-2">{post.content}</p>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-0.5"><Heart size={10} /> {formatNum(post.likes)}</span>
                        <span className="flex items-center gap-0.5"><MessageSquare size={10} /> {formatNum(post.comments)}</span>
                        <span className="flex items-center gap-0.5"><Share2 size={10} /> {formatNum(post.shares)}</span>
                        {post.views !== undefined && <span className="flex items-center gap-0.5"><Eye size={10} /> {formatNum(post.views)}</span>}
                      </div>
                    </div>
                  ))}
                  {posts.length === 0 && (
                    <div className="text-center py-8 text-xs text-muted-foreground">Aucun post dans ce stream</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Stream Modal */}
      {showAddStream && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowAddStream(false)}>
          <div className="bg-card border border-border rounded-lg w-full max-w-sm shadow-2xl animate-fade-in p-5 space-y-4" onClick={e => e.stopPropagation()}>
            <h2 className="font-semibold text-foreground">Nouveau stream</h2>
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Plateforme</label>
              <div className="flex gap-2 mt-1">
                {(['instagram', 'youtube', 'facebook'] as const).map(p => {
                  const I = platformIcons[p];
                  return (
                    <button key={p} onClick={() => setNewStreamPlatform(p)} className={`flex items-center gap-1.5 px-3 py-2 rounded text-sm font-medium border transition-colors ${newStreamPlatform === p ? 'bg-primary text-primary-foreground border-transparent' : 'border-border text-muted-foreground hover:text-foreground'}`}>
                      <I size={14} /> {p.charAt(0).toUpperCase() + p.slice(1)}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Type</label>
              <select value={newStreamType} onChange={e => setNewStreamType(e.target.value as StreamType)} className="mt-1 w-full px-3 py-2 bg-secondary border border-border rounded text-sm text-foreground">
                <option value="feed">Feed</option>
                <option value="mentions">Mentions</option>
                <option value="hashtag">Hashtag</option>
                <option value="scheduled">Programmés</option>
              </select>
            </div>
            {newStreamType === 'hashtag' && (
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Hashtag</label>
                <input value={newStreamQuery} onChange={e => setNewStreamQuery(e.target.value)} placeholder="creatoreconomy" className="mt-1 w-full px-3 py-2 bg-secondary border border-border rounded text-sm text-foreground placeholder:text-muted-foreground" />
              </div>
            )}
            <button onClick={addStream} className="w-full px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded hover:opacity-90 transition-opacity">Ajouter</button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default StreamsPage;
