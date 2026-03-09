export interface Creator {
  id: string;
  name: string;
  photo_url: string;
  role: string;
  color_hex: string;
  is_archived: boolean;
  platforms: {
    instagram: PlatformData | null;
    youtube: PlatformData | null;
    facebook: PlatformData | null;
  };
  weightedScore: number;
  growth30d: number;
  status: 'growing' | 'stable' | 'declining';
}

export interface PlatformData {
  followers: number;
  followersDelta: number;
  reach: number;
  impressions: number;
  engagementRate: number;
  views: number;
  // YT specific
  watchTimeHours?: number;
  ctr?: number;
  retentionRate?: number;
  // IG specific
  saves?: number;
  reelViews?: number;
  // FB specific
  organicReach?: number;
  paidReach?: number;
  reactions?: number;
  sparkline: number[];
}

export interface ContentItem {
  id: string;
  creatorId: string;
  platform: 'instagram' | 'youtube' | 'facebook';
  title: string;
  thumbnail_url: string;
  views: number;
  likes: number;
  comments: number;
  saves: number;
  engagementRate: number;
  published_at: string;
}

export const creators: Creator[] = [
  {
    id: '1',
    name: 'Sarah Chen',
    photo_url: '',
    role: 'Lead Host',
    color_hex: '#F2C811',
    is_archived: false,
    platforms: {
      instagram: {
        followers: 125400,
        followersDelta: 3200,
        reach: 89000,
        impressions: 234000,
        engagementRate: 5.2,
        views: 456000,
        saves: 12300,
        reelViews: 890000,
        sparkline: [120000, 121000, 122500, 123000, 123800, 124500, 125400],
      },
      youtube: {
        followers: 89200,
        followersDelta: 1800,
        reach: 145000,
        impressions: 567000,
        engagementRate: 6.8,
        views: 1200000,
        watchTimeHours: 45000,
        ctr: 8.4,
        retentionRate: 52,
        sparkline: [86000, 86800, 87200, 87900, 88300, 88800, 89200],
      },
      facebook: {
        followers: 34500,
        followersDelta: -200,
        reach: 23000,
        impressions: 67000,
        engagementRate: 2.1,
        views: 89000,
        organicReach: 18000,
        paidReach: 5000,
        reactions: 4500,
        sparkline: [35000, 34900, 34800, 34700, 34600, 34500, 34500],
      },
    },
    weightedScore: 5.14,
    growth30d: 4.2,
    status: 'growing',
  },
  {
    id: '2',
    name: 'Marcus Johnson',
    photo_url: '',
    role: 'Co-Host',
    color_hex: '#4FC3F7',
    is_archived: false,
    platforms: {
      instagram: {
        followers: 78900,
        followersDelta: 1200,
        reach: 54000,
        impressions: 156000,
        engagementRate: 4.1,
        views: 234000,
        saves: 8900,
        reelViews: 560000,
        sparkline: [76500, 77000, 77400, 77800, 78200, 78500, 78900],
      },
      youtube: {
        followers: 156000,
        followersDelta: 4500,
        reach: 230000,
        impressions: 890000,
        engagementRate: 7.2,
        views: 2300000,
        watchTimeHours: 78000,
        ctr: 9.1,
        retentionRate: 48,
        sparkline: [148000, 149500, 151000, 152500, 154000, 155200, 156000],
      },
      facebook: {
        followers: 12300,
        followersDelta: 300,
        reach: 8900,
        impressions: 23000,
        engagementRate: 1.8,
        views: 34000,
        organicReach: 7200,
        paidReach: 1700,
        reactions: 2100,
        sparkline: [11800, 11900, 12000, 12050, 12100, 12200, 12300],
      },
    },
    weightedScore: 6.12,
    growth30d: 5.8,
    status: 'growing',
  },
  {
    id: '3',
    name: 'Aisha Patel',
    photo_url: '',
    role: 'Producer',
    color_hex: '#81C784',
    is_archived: false,
    platforms: {
      instagram: {
        followers: 45200,
        followersDelta: 400,
        reach: 32000,
        impressions: 89000,
        engagementRate: 3.4,
        views: 123000,
        saves: 5600,
        reelViews: 340000,
        sparkline: [44500, 44600, 44800, 44900, 45000, 45100, 45200],
      },
      youtube: {
        followers: 23400,
        followersDelta: 200,
        reach: 34000,
        impressions: 98000,
        engagementRate: 4.5,
        views: 345000,
        watchTimeHours: 12000,
        ctr: 6.2,
        retentionRate: 44,
        sparkline: [23000, 23050, 23100, 23200, 23250, 23300, 23400],
      },
      facebook: {
        followers: 8900,
        followersDelta: -50,
        reach: 5600,
        impressions: 15000,
        engagementRate: 1.2,
        views: 18000,
        organicReach: 4800,
        paidReach: 800,
        reactions: 1200,
        sparkline: [9000, 8980, 8960, 8940, 8930, 8910, 8900],
      },
    },
    weightedScore: 3.67,
    growth30d: 1.2,
    status: 'stable',
  },
  {
    id: '4',
    name: 'David Kim',
    photo_url: '',
    role: 'Guest Host',
    color_hex: '#FF8A65',
    is_archived: false,
    platforms: {
      instagram: {
        followers: 234000,
        followersDelta: -1200,
        reach: 156000,
        impressions: 456000,
        engagementRate: 2.8,
        views: 678000,
        saves: 15600,
        reelViews: 1200000,
        sparkline: [236000, 235800, 235500, 235000, 234800, 234400, 234000],
      },
      youtube: {
        followers: 67800,
        followersDelta: -400,
        reach: 89000,
        impressions: 234000,
        engagementRate: 3.2,
        views: 567000,
        watchTimeHours: 23000,
        ctr: 5.8,
        retentionRate: 38,
        sparkline: [68500, 68400, 68200, 68100, 67900, 67800, 67800],
      },
      facebook: {
        followers: 56700,
        followersDelta: -800,
        reach: 34000,
        impressions: 89000,
        engagementRate: 1.5,
        views: 123000,
        organicReach: 28000,
        paidReach: 6000,
        reactions: 5600,
        sparkline: [57800, 57600, 57400, 57200, 57000, 56800, 56700],
      },
    },
    weightedScore: 2.71,
    growth30d: -2.1,
    status: 'declining',
  },
  {
    id: '5',
    name: 'Emma Rodriguez',
    photo_url: '',
    role: 'Editor',
    color_hex: '#CE93D8',
    is_archived: false,
    platforms: {
      instagram: {
        followers: 67800,
        followersDelta: 890,
        reach: 45000,
        impressions: 123000,
        engagementRate: 4.8,
        views: 234000,
        saves: 7800,
        reelViews: 456000,
        sparkline: [66200, 66500, 66800, 67000, 67300, 67500, 67800],
      },
      youtube: null,
      facebook: {
        followers: 23400,
        followersDelta: 450,
        reach: 15600,
        impressions: 45000,
        engagementRate: 2.4,
        views: 56000,
        organicReach: 12000,
        paidReach: 3600,
        reactions: 3200,
        sparkline: [22600, 22700, 22900, 23000, 23100, 23200, 23400],
      },
    },
    weightedScore: 4.17,
    growth30d: 3.1,
    status: 'growing',
  },
];

export const contentItems: ContentItem[] = [
  { id: '1', creatorId: '1', platform: 'instagram', title: 'Behind the scenes ep. 42', thumbnail_url: '', views: 45000, likes: 3200, comments: 890, saves: 1200, engagementRate: 6.2, published_at: '2026-03-08' },
  { id: '2', creatorId: '1', platform: 'youtube', title: 'The Future of AI in Media', thumbnail_url: '', views: 234000, likes: 12000, comments: 4500, saves: 0, engagementRate: 7.1, published_at: '2026-03-07' },
  { id: '3', creatorId: '1', platform: 'instagram', title: 'Q&A with our listeners', thumbnail_url: '', views: 23000, likes: 1800, comments: 456, saves: 890, engagementRate: 5.4, published_at: '2026-03-06' },
  { id: '4', creatorId: '1', platform: 'facebook', title: 'Weekly roundup #12', thumbnail_url: '', views: 8900, likes: 450, comments: 123, saves: 0, engagementRate: 1.8, published_at: '2026-03-05' },
  { id: '5', creatorId: '1', platform: 'youtube', title: 'Interview: Tech Leaders 2026', thumbnail_url: '', views: 189000, likes: 9800, comments: 3200, saves: 0, engagementRate: 6.9, published_at: '2026-03-04' },
  { id: '6', creatorId: '2', platform: 'youtube', title: 'Deep Dive: Creator Economy', thumbnail_url: '', views: 456000, likes: 23000, comments: 8900, saves: 0, engagementRate: 7.8, published_at: '2026-03-08' },
  { id: '7', creatorId: '2', platform: 'instagram', title: 'Studio tour 2026', thumbnail_url: '', views: 34000, likes: 2300, comments: 567, saves: 780, engagementRate: 4.6, published_at: '2026-03-07' },
];

export const weeklyReachData = [
  { week: 'W1', instagram: 245000, youtube: 380000, facebook: 89000 },
  { week: 'W2', instagram: 267000, youtube: 420000, facebook: 92000 },
  { week: 'W3', instagram: 289000, youtube: 390000, facebook: 85000 },
  { week: 'W4', instagram: 312000, youtube: 456000, facebook: 98000 },
  { week: 'W5', instagram: 298000, youtube: 478000, facebook: 94000 },
  { week: 'W6', instagram: 334000, youtube: 510000, facebook: 101000 },
  { week: 'W7', instagram: 356000, youtube: 534000, facebook: 96000 },
  { week: 'W8', instagram: 378000, youtube: 567000, facebook: 103000 },
];

export const followerGrowthData = [
  { date: 'Jan', total: 580000, instagram: 320000, youtube: 200000, facebook: 60000 },
  { date: 'Feb', total: 612000, instagram: 338000, youtube: 210000, facebook: 64000 },
  { date: 'Mar', total: 645000, instagram: 356000, youtube: 222000, facebook: 67000 },
  { date: 'Apr', total: 678000, instagram: 370000, youtube: 238000, facebook: 70000 },
  { date: 'May', total: 710000, instagram: 385000, youtube: 252000, facebook: 73000 },
  { date: 'Jun', total: 735000, instagram: 398000, youtube: 262000, facebook: 75000 },
  { date: 'Jul', total: 768000, instagram: 412000, youtube: 278000, facebook: 78000 },
  { date: 'Aug', total: 801000, instagram: 430000, youtube: 290000, facebook: 81000 },
  { date: 'Sep', total: 834000, instagram: 448000, youtube: 303000, facebook: 83000 },
];

export function formatNumber(n: number): string {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
}

export function getScoreColor(score: number): string {
  if (score > 4) return 'text-success';
  if (score >= 2) return 'text-warning';
  return 'text-decline';
}

export function getTotalFollowers(creator: Creator): number {
  let total = 0;
  if (creator.platforms.instagram) total += creator.platforms.instagram.followers;
  if (creator.platforms.youtube) total += creator.platforms.youtube.followers;
  if (creator.platforms.facebook) total += creator.platforms.facebook.followers;
  return total;
}
