export interface Artist {
  id: string;
  name: string;
  aliases: string[];
  fanAbbr: string[];
  competitors: string[];
  currentShow: string;
  avatar: string;
}

export interface TrajectoryPoint {
  time: string;
  rank: number;
  heat: number;
  event?: string;
  marketingBurst?: boolean;
  controlDeformation?: boolean;
  negativeBinding?: boolean;
}

export interface MarketingInfo {
  totalAccounts: number;
  peakTime: string;
  concentrationLevel: 'low' | 'medium' | 'high';
  samplePosts: string[];
}

export interface ControlCommentInfo {
  mainTags: string[];
  deformedTags: string[];
  deformationRate: number;
}

export interface NegativeWordInfo {
  words: string[];
  bindingTrend: 'rising' | 'stable' | 'falling';
  bindingScore: number;
  peakTime: string;
}

export interface HotSearch {
  id: string;
  stableKey: string;
  keyword: string;
  rank: number;
  heat: number;
  trend: 'up' | 'down' | 'stable';
  category: 'positive' | 'controversial' | 'competitor';
  artistId: string;
  isMarketing: boolean;
  riskLevel: 'low' | 'medium' | 'high';
  peakRank: number;
  firstSeen: string;
  trajectory: TrajectoryPoint[];
  marketingInfo: MarketingInfo;
  controlCommentInfo: ControlCommentInfo;
  negativeWordInfo: NegativeWordInfo;
  competitorName?: string;
}

export type RoleType = 'promotion' | 'business' | 'fanOperation';
export type NoteStatus = 'pending' | 'inProgress' | 'done' | 'reviewed';

export interface Note {
  id: string;
  topicId: string;
  topicKeyword: string;
  topicStableKey: string;
  role: RoleType;
  author: string;
  content: string;
  actionTags: string[];
  createdAt: string;
  status: NoteStatus;
}

export const ROLE_LABELS: Record<RoleType, string> = {
  promotion: '宣传',
  business: '商务',
  fanOperation: '粉丝运营',
};

export const NOTE_STATUS_LABELS: Record<NoteStatus, string> = {
  pending: '待跟进',
  inProgress: '处理中',
  done: '已处理',
  reviewed: '已复盘',
};

export const NOTE_STATUS_COLORS: Record<NoteStatus, string> = {
  pending: 'bg-text-muted/20 text-text-muted border-text-muted/30',
  inProgress: 'bg-warning/15 text-warning border-warning/30',
  done: 'bg-positive/15 text-positive border-positive/30',
  reviewed: 'bg-primary/15 text-primary border-primary/30',
};

export const ACTION_TAGS = [
  '暂缓物料',
  '补充澄清',
  '观察评论区',
  '联系媒体',
  '粉丝引导',
  '发布声明',
  '商务对接',
  '监测竞品',
];

export const CATEGORY_LABELS = {
  positive: '正向曝光',
  controversial: '争议扩散',
 竞品抢位: '竞品抢位',
};
