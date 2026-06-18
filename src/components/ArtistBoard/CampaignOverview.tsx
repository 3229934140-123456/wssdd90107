import { useAppStore } from '../../store/useAppStore';
import {
  TrendingUp,
  AlertTriangle,
  Users,
  ChevronRight,
  Flame,
  ClipboardList,
  Clock,
} from 'lucide-react';
import type { HotSearch, Note } from '../../types';
import { NOTE_STATUS_LABELS, NOTE_STATUS_COLORS, ROLE_LABELS } from '../../types';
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

interface TodoItem {
  topic: HotSearch;
  notes: Note[];
  pendingCount: number;
  inProgressCount: number;
  topStatus: 'pending' | 'inProgress';
  topAuthor: string;
  topRole: string;
}

export function CampaignOverview() {
  const { hotSearches, setSelectedTopicId, notes } = useAppStore();

  const getCategoryData = (cat: keyof typeof categoryConfig) => {
    const list = hotSearches.filter((hs) => hs.category === cat);
    const topRisk =
      list.length > 0
        ? list.reduce((a, b) => (a.rank && b.rank && a.rank < b.rank ? a : b))
        : null;
    return { count: list.length, topRisk };
  };

  // 聚合待办事项：有 pending 或 inProgress 批注的话题
  const getTodoItems = (): TodoItem[] => {
    const topicNoteMap = new Map<string, Note[]>();
    notes.forEach((n) => {
      if (n.status === 'pending' || n.status === 'inProgress') {
        // 通过 topicKeyword 找对应热搜
        const topic = hotSearches.find((hs) => hs.keyword === n.topicKeyword);
        if (topic) {
          if (!topicNoteMap.has(topic.id)) {
            topicNoteMap.set(topic.id, []);
          }
          topicNoteMap.get(topic.id)!.push(n);
        }
      }
    });

    const items: TodoItem[] = [];
    topicNoteMap.forEach((topicNotes, topicId) => {
      const topic = hotSearches.find((h) => h.id === topicId);
      if (!topic) return;

      const pendingNotes = topicNotes.filter((n) => n.status === 'pending');
      const inProgressNotes = topicNotes.filter((n) => n.status === 'inProgress');

      const sortedNotes = [...topicNotes].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      const topNote = sortedNotes[0];

      items.push({
        topic,
        notes: topicNotes,
        pendingCount: pendingNotes.length,
        inProgressCount: inProgressNotes.length,
        topStatus: inProgressNotes.length > 0 ? 'inProgress' : 'pending',
        topAuthor: topNote.author,
        topRole: topNote.role,
      });
    });

    // 排序：争议 > 竞品 > 正向，同类别按排名升序
    const priority: Record<string, number> = {
      controversial: 0,
      competitor: 1,
      positive: 2,
    };
    return items.sort((a, b) => {
      const catDiff = priority[a.topic.category] - priority[b.topic.category];
      if (catDiff !== 0) return catDiff;
      return a.topic.rank - b.topic.rank;
    });
  };

  const todoItems = getTodoItems();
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
            <ChevronRight
              size={12}
              className="text-text-muted group-hover:text-text-primary transition-colors"
            />
          </div>
        ) : (
          <p className="text-[10px] text-text-muted mt-2">暂无相关热搜</p>
        )}
      </div>
    );
  };

  const total = positive.count + controversial.count + competitor.count;
  const hasUnresolved = controversial.count > 0;
  const totalTodo = todoItems.reduce((sum, t) => sum + t.pendingCount + t.inProgressCount, 0);

  return (
    <div className="bg-surface border border-border rounded-xl p-3 space-y-3">
      <div className="flex items-center gap-2">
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

      {/* 待办事项入口 */}
      {todoItems.length > 0 && (
        <div className="pt-3 border-t border-border">
          <div className="flex items-center gap-2 mb-2">
            <ClipboardList size={12} className="text-warning" />
            <span className="text-xs font-medium text-text-primary">待办处置</span>
            <span className="text-[10px] text-text-muted">
              {todoItems.length} 个话题 · {totalTodo} 项待处理
            </span>
          </div>

          <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
            {todoItems.map((item) => {
              const cfg = categoryConfig[item.topic.category];
              return (
                <div
                  key={item.topic.id}
                  onClick={() => handleJump(item.topic)}
                  className={cn(
                    'flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all group hover:bg-surface-hover',
                    cfg.border + '/50'
                  )}
                >
                  <div
                    className={cn(
                      'w-6 h-6 rounded-full flex items-center justify-center shrink-0',
                      cfg.bg
                    )}
                  >
                    <Clock size={10} className={cfg.text} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-medium text-text-primary truncate group-hover:underline">
                      {item.topic.keyword}
                    </p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[9px] text-text-muted">
                        Top{item.topic.rank}
                      </span>
                      <span className="text-[9px] text-text-muted">·</span>
                      <span className="text-[9px] text-text-muted">
                        {ROLE_LABELS[item.topRole as keyof typeof ROLE_LABELS]} · {item.topAuthor}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    {item.inProgressCount > 0 && (
                      <span
                        className={cn(
                          'text-[9px] px-1.5 py-0.5 rounded border',
                          NOTE_STATUS_COLORS.inProgress
                        )}
                      >
                        处理中 {item.inProgressCount}
                      </span>
                    )}
                    {item.pendingCount > 0 && (
                      <span
                        className={cn(
                          'text-[9px] px-1.5 py-0.5 rounded border',
                          NOTE_STATUS_COLORS.pending
                        )}
                      >
                        待跟进 {item.pendingCount}
                      </span>
                    )}
                  </div>

                  <ChevronRight
                    size={12}
                    className="text-text-muted group-hover:text-text-primary shrink-0"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
