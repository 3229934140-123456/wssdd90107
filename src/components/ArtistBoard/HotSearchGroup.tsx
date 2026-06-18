import { Sparkles, AlertOctagon, Swords } from 'lucide-react';
import type { HotSearch } from '../../types';
import { HotSearchCard } from './HotSearchCard';
import { cn } from '../../lib/utils';

interface HotSearchGroupProps {
  title: string;
  category: 'positive' | 'controversial' | 'competitor';
  hotSearches: HotSearch[];
}

const categoryConfig = {
  positive: {
    icon: Sparkles,
    color: 'text-positive',
    bg: 'bg-positive/10',
    border: 'border-positive/30',
  },
  controversial: {
    icon: AlertOctagon,
    color: 'text-danger',
    bg: 'bg-danger/10',
    border: 'border-danger/30',
  },
  competitor: {
    icon: Swords,
    color: 'text-warning',
    bg: 'bg-warning/10',
    border: 'border-warning/30',
  },
};

export function HotSearchGroup({ title, category, hotSearches }: HotSearchGroupProps) {
  const config = categoryConfig[category];
  const Icon = config.icon;

  const sortedSearches = [...hotSearches].sort((a, b) => a.rank - b.rank);

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <div className={cn('flex items-center gap-2 px-3 py-2 rounded-t-lg border border-b-0', config.border, config.bg)}>
        <Icon size={16} className={config.color} />
        <h3 className={cn('font-semibold text-sm', config.color)}>{title}</h3>
        <span className={cn('ml-auto text-xs px-2 py-0.5 rounded-full', config.bg, config.color)}>
          {sortedSearches.length}
        </span>
      </div>

      <div className={cn('flex-1 min-h-0 overflow-y-auto space-y-2 p-2 border border-t-0 rounded-b-lg', config.border)}>
        {sortedSearches.length > 0 ? (
          sortedSearches.map((hs) => (
            <HotSearchCard key={hs.id} hotSearch={hs} />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-text-muted">
            <Icon size={24} className="opacity-30 mb-2" />
            <p className="text-xs">暂无相关热搜</p>
          </div>
        )}
      </div>
    </div>
  );
}
