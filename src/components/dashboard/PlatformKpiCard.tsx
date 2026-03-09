import { TrendingUp, TrendingDown } from 'lucide-react';
import { PlatformData, formatNumber } from '@/data/mockData';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';

interface PlatformKpiCardProps {
  platform: 'instagram' | 'youtube' | 'facebook';
  data: PlatformData;
}

const platformConfig = {
  instagram: { label: 'Instagram', color: 'hsl(340, 82%, 54%)', bgClass: 'pbi-platform-ig-bg', metric: 'Followers' },
  youtube: { label: 'YouTube', color: 'hsl(0, 100%, 50%)', bgClass: 'pbi-platform-yt-bg', metric: 'Subscribers' },
  facebook: { label: 'Facebook', color: 'hsl(214, 89%, 52%)', bgClass: 'pbi-platform-fb-bg', metric: 'Fans' },
};

export function PlatformKpiCard({ platform, data }: PlatformKpiCardProps) {
  const config = platformConfig[platform];
  const sparklineData = data.sparkline.map((v, i) => ({ v, i }));
  const isPositive = data.followersDelta >= 0;

  return (
    <div className="pbi-card animate-fade-in overflow-hidden">
      <div className={`${config.bgClass} h-1`} />
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {config.label}
          </span>
          <div className={`flex items-center gap-1 text-xs font-medium ${isPositive ? 'text-success' : 'text-decline'}`}>
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {isPositive ? '+' : ''}{formatNumber(data.followersDelta)}
          </div>
        </div>

        <div className="text-2xl font-bold text-foreground">{formatNumber(data.followers)}</div>
        <div className="text-[10px] text-muted-foreground uppercase mt-0.5">{config.metric}</div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          <div>
            <div className="text-lg font-bold text-foreground">{data.engagementRate}%</div>
            <div className="text-[10px] text-muted-foreground uppercase">Engagement</div>
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">{formatNumber(data.reach)}</div>
            <div className="text-[10px] text-muted-foreground uppercase">Reach</div>
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">{formatNumber(data.impressions)}</div>
            <div className="text-[10px] text-muted-foreground uppercase">Impressions</div>
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">{formatNumber(data.views)}</div>
            <div className="text-[10px] text-muted-foreground uppercase">Views</div>
          </div>
          {platform === 'youtube' && data.watchTimeHours && (
            <>
              <div>
                <div className="text-lg font-bold text-foreground">{formatNumber(data.watchTimeHours)}h</div>
                <div className="text-[10px] text-muted-foreground uppercase">Watch Time</div>
              </div>
              <div>
                <div className="text-lg font-bold text-foreground">{data.ctr}%</div>
                <div className="text-[10px] text-muted-foreground uppercase">CTR</div>
              </div>
            </>
          )}
        </div>

        <div className="mt-3 h-10">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparklineData}>
              <defs>
                <linearGradient id={`spark-${platform}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={config.color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={config.color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="v"
                stroke={config.color}
                strokeWidth={1.5}
                fill={`url(#spark-${platform})`}
                isAnimationActive={true}
                animationDuration={300}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
