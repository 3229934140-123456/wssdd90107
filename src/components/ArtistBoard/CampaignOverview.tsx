import { useAppStore } from '../../store/useAppStore';
import { TrendingUp, AlertTriangle, Users, ChevronRight, Flame } from 'lucide-react';
import type { HotSearch } from '../../types';
import { cn } from '../../lib/utils';

const categoryConfig = {
  positive: {
    label: '正向曝光',
    icon: TrendingUp,
    color: 'positive',
    bg: 'bg-positive/10',
    border: 'border-positive/30',
    text: 'text-positive',
    ring: 'hover:ring-positive/30',
  },
  controversial: {
    label: '争议扩散',
    icon: AlertTriangle,
    color: 'danger',
    bg: 'bg-danger/10',
    border: 'border-danger/30',
    text: 'text-danger',
    ring: 'hover:ring-danger/30',
  },
  competitor: {
    label: '竞品抢位',
    icon: Users,
    color: 'warning',
    bg: 'bg-warning/10',
    border: 'border-warning/30',
    text: 'text-warning',
    ring: 'hover:ring-warning/30',
  },
} as const;

export function CampaignOverview() {
  const { hotSearches, setSelectedTopicId } = useAppStore();

  const getCategoryData = (cat: keyof typeof categoryConfig) => {
    const list = hotSearches.filter((hs) => hs.category === cat);
    const topRisk =
      list.length > 0
        ? list.reduce((a, b) => (a.rank && b.rank && a.rank < b.rank ? a : b))
        : null;
    return { count: list.length, topRisk };
  };

  const positive = getCategoryData('positive');
  const controversial = getCategoryData('controversial');
  const competitor = getCategoryData('competitor');

  const handleJump = (hs: HotSearch) => {
    setSelectedTopicId(hs.id);
  };

  const renderCard = (
    cat: keyof typeof categoryConfig,
    data: { count: number; topRisk: HotSearch | null }
  ) => {
    const cfg = categoryConfig[cat];
    const Icon = cfg.icon;
    return (
      <div
        className={cn(
          'flex-1 bg-surface border rounded-xl p-2.5 transition-all cursor-pointer group',
          cfg.border,
          data.topRisk ? cfg.ring + ' hover:ring-2' : 'opacity-80'
        )}
        onClick={() => data.topRisk && handleJump(data.topRisk)}
      >
        <div className="flex items-center gap-1.5 mb-1.5">
          <div className={cn('w-5 h-5 rounded flex items-center justify-center', cfg.bg)}>
            <Icon size={10} className={cfg.text} />
          </div>
          <span className="text-xs text-text-secondary">{cfg.label}</span>
          <span className="ml-auto text-lg font-bold font-mono text-text-primary">
            {data.count}
          </span>
        </div>

        {data.topRisk ? (
          <div className="flex items-center gap-1 mt-2">
            <Flame size={10} className={cfg.text} />
            <div className="flex-1 min-w-0">
              <p
                className={cn(
                  'text-[11px] truncate font-medium group-hover:underline',
                  cfg.text
                )}
              >
                {data.topRisk.keyword}
              </p>
              <p className="text-[10px] text-text-muted">
                Top{data.topRisk.rank} · {(data.topRisk.heat / 10000).toFixed(0)}万
              </p>
            </div>
            <ChevronRight size={12} className="text-text-muted group-hover:text-text-primary transition-colors" />
          </div>
        ) : (
          <p className="text-[10px] text-text-muted mt-2">暂无相关热搜</p>
        )}
      </div>
    );
  };

  const total = positive.count + controversial.count + competitor.count;
  const hasUnresolved = controversial.count > 0;

  return (
    <div className="bg-surface border border-border rounded-xl p-3">
      <div className="flex items-center gap-2 mb-2.5">
        <span className="w-1 h-4 bg-primary rounded-full"></span>
        <h3 className="text-sm font-semibold text-text-primary">宣传期概览</h3>
        <span className="ml-auto text-[10px] text-text-muted">
          共 {total} 条在榜热搜
        </span>
        {hasUnresolved && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-danger/10 text-danger border border-danger/30 animate-pulse">
            ⚠️ 存在争议风险
          </span>
        )}
      </div>

      <div className="flex gap-2">
        {renderCard('positive', positive)}
        {renderCard('controversial', controversial)}
        {renderCard('competitor', competitor)}
      </div>
    </div>
  );
}
