import { TrendingUp, TrendingDown, Minus, Megaphone, AlertTriangle } from 'lucide-react';
import type { HotSearch } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../lib/utils';

interface HotSearchCardProps {
  hotSearch: HotSearch;
}

export function HotSearchCard({ hotSearch }: HotSearchCardProps) {
  const { selectedTopicId, setSelectedTopicId } = useAppStore();
  const isSelected = selectedTopicId === hotSearch.id;

  const categoryStyles = {
    positive: {
      border: 'border-l-positive',
      glow: 'shadow-positive-glow/20',
      badge: 'bg-positive/10 text-positive',
    },
    controversial: {
      border: 'border-l-danger',
      glow: 'shadow-danger-glow/20',
      badge: 'bg-danger/10 text-danger',
    },
    competitor: {
      border: 'border-l-warning',
      glow: 'shadow-warning-glow/20',
      badge: 'bg-warning/10 text-warning',
    },
  };

  const rankColors = {
    1: 'text-danger',
    2: 'text-warning',
    3: 'text-positive',
  };

  const style = categoryStyles[hotSearch.category];
  const rankColor = rankColors[hotSearch.rank as keyof typeof rankColors] || 'text-text-secondary';

  const formatHeat = (heat: number) => {
    if (heat >= 10000) {
      return (heat / 10000).toFixed(1) + '万';
    }
    return heat.toString();
  };

  const TrendIcon = hotSearch.trend === 'up' ? TrendingUp : hotSearch.trend === 'down' ? TrendingDown : Minus;
  const trendColor = hotSearch.trend === 'up' ? 'text-danger' : hotSearch.trend === 'down' ? 'text-positive' : 'text-text-muted';

  return (
    <div
      onClick={() => setSelectedTopicId(hotSearch.id)}
      className={cn(
        'relative pl-3 pr-3 py-3 bg-surface border border-border rounded-lg cursor-pointer',
        'transition-all duration-200 hover:bg-surface-hover hover:-translate-y-0.5',
        'border-l-4',
        style.border,
        isSelected && 'ring-2 ring-primary/50 bg-surface-hover'
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn('text-2xl font-bold font-mono w-8 text-center shrink-0', rankColor)}>
          {hotSearch.rank}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-text-primary font-medium text-sm truncate">
              {hotSearch.keyword}
            </h4>
            {hotSearch.isMarketing && (
              <Megaphone size={12} className="text-warning shrink-0" aria-label="营销号推动" />
            )}
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono text-text-secondary">
              {formatHeat(hotSearch.heat)} 热度
            </span>
            <span className={cn('inline-flex items-center gap-0.5', trendColor)}>
              <TrendIcon size={12} />
              {hotSearch.trend === 'up' ? '上升' : hotSearch.trend === 'down' ? '下降' : '持平'}
            </span>
          </div>

          {hotSearch.competitorName && (
            <div className="mt-1.5">
              <span className="text-xs text-text-muted">
                竞品：{hotSearch.competitorName}
              </span>
            </div>
          )}

          {hotSearch.category === 'controversial' && (
            <div className="mt-1.5 flex items-center gap-1">
              <AlertTriangle size={12} className="text-danger" />
              <span className={cn('text-xs px-1.5 py-0.5 rounded', style.badge)}>
                {hotSearch.riskLevel === 'high' ? '高风险' : hotSearch.riskLevel === 'medium' ? '中风险' : '低风险'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
