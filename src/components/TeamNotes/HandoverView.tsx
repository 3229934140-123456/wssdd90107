import { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import {
  Handshake,
  Copy,
  Check,
  ChevronRight,
  AlertCircle,
  Clock,
  UserX,
  User,
} from 'lucide-react';
import type { HotSearch, Note } from '../../types';
import {
  NOTE_STATUS_LABELS,
  NOTE_STATUS_COLORS,
  ROLE_LABELS,
  CATEGORY_LABELS,
} from '../../types';
import { cn } from '../../lib/utils';

interface HandoverItem {
  topic: HotSearch;
  notes: Note[];
  lastActionNote: Note | null;
  ownerName: string;
  ownerRole: string;
  status: 'pending' | 'inProgress' | 'done' | 'reviewed' | 'unassigned';
  blockReason: string;
  nextStep: string;
}

// 高风险判断
const isHighRisk = (hs: HotSearch): boolean => {
  if (hs.category === 'controversial') return hs.riskLevel === 'high' || hs.rank <= 20;
  if (hs.category === 'competitor') return hs.rank <= 10;
  return false;
};

// 生成卡住原因
const getBlockReason = (item: { notes: Note[]; status: HandoverItem['status']; topic: HotSearch }): string => {
  if (item.status === 'unassigned') return '未分配负责人，话题无人跟进';
  if (item.status === 'pending') return '事项尚未启动，等待相关角色介入';
  const lastNote = item.notes[item.notes.length - 1];
  if (!lastNote) return '暂无处置记录';
  if (lastNote.content.includes('法务') || lastNote.content.includes('审核')) return '等待法务审核/审批流程';
  if (lastNote.content.includes('品牌') || lastNote.content.includes('商务')) return '等待品牌方/商务侧反馈';
  if (lastNote.content.includes('后援会') || lastNote.content.includes('粉丝')) return '等待粉丝运营侧落地执行';
  if (item.topic.category === 'controversial') return '舆情仍在发酵，需持续监测评论区';
  return '处理中，持续跟进进展';
};

// 生成下一步建议
const getNextStep = (item: HandoverItem): string => {
  if (item.status === 'unassigned') {
    return `请宣传组先介入，评估「${item.topic.keyword}」的风险等级并分配责任人`;
  }
  if (item.status === 'pending') {
    return `请${ROLE_LABELS[item.ownerRole as keyof typeof ROLE_LABELS] || '对应角色'}（${item.ownerName}）尽快启动处置`;
  }
  if (item.status === 'reviewed') {
    return '处置已闭环，可归档并总结经验';
  }
  if (item.status === 'done') {
    return '处置已完成，请经纪人确认是否进入复盘环节';
  }
  const lastNote = item.lastActionNote;
  if (lastNote?.actionTags.includes('发布声明')) return '跟进声明发布后的舆情走向，每30分钟监测一次';
  if (lastNote?.actionTags.includes('粉丝引导')) return '查看粉丝控评效果，必要时补充二次引导';
  if (lastNote?.actionTags.includes('暂缓物料')) return '待舆情降温后与品牌方沟通新的排期方案';
  if (lastNote?.actionTags.includes('补充澄清')) return '收集更多澄清素材，评估是否需要二次发声';
  if (lastNote?.actionTags.includes('监测竞品')) return '对比竞品投放节奏，调整我方物料时间';
  return '跟进当前动作的落地效果，及时更新台账状态';
};

export function HandoverView() {
  const { hotSearches, notes, setSelectedTopicId, setShowLedger } = useAppStore();
  const [copied, setCopied] = useState(false);

  // 聚合所有高风险话题 + 有未完成批注的话题
  const getHandoverItems = (): HandoverItem[] => {
    const topicMap = new Map<string, { topic: HotSearch; notes: Note[] }>();

    hotSearches
      .filter((hs) => isHighRisk(hs))
      .forEach((hs) => topicMap.set(hs.id, { topic: hs, notes: [] }));

    notes.forEach((n) => {
      const topic =
        hotSearches.find((hs) => hs.stableKey === n.topicStableKey) ||
        hotSearches.find((hs) => hs.keyword === n.topicKeyword) ||
        hotSearches.find((hs) => hs.id === n.topicId);
      if (topic) {
        if (!topicMap.has(topic.id)) {
          topicMap.set(topic.id, { topic, notes: [] });
        }
        topicMap.get(topic.id)!.notes.push(n);
      }
    });

    const items: HandoverItem[] = [];
    topicMap.forEach(({ topic, notes: tNotes }) => {
      if (!isHighRisk(topic) && tNotes.every((n) => n.status === 'done' || n.status === 'reviewed')) {
        return; // 非高风险且已闭环的不展示
      }

      const sortedNotes = [...tNotes].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      const lastActionNote = sortedNotes[0] || null;

      const unfinished = sortedNotes.filter(
        (n) => n.status === 'pending' || n.status === 'inProgress'
      );
      const hasReviewed = sortedNotes.some((n) => n.status === 'reviewed');
      const hasDone = sortedNotes.some((n) => n.status === 'done');

      let status: HandoverItem['status'] = 'unassigned';
      if (sortedNotes.length > 0) {
        if (hasReviewed && unfinished.length === 0) status = 'reviewed';
        else if (hasDone && unfinished.length === 0) status = 'done';
        else if (unfinished.some((n) => n.status === 'inProgress')) status = 'inProgress';
        else status = 'pending';
      }

      const ownerName = lastActionNote?.author || '待分配';
      const ownerRole = lastActionNote?.role || '';

      const baseItem = { topic, notes: sortedNotes, lastActionNote, ownerName, ownerRole, status };
      items.push({
        ...baseItem,
        blockReason: getBlockReason(baseItem),
        nextStep: getNextStep({ ...baseItem, blockReason: '', nextStep: '' }),
      });
    });

    const priority: Record<string, number> = {
      controversial: 0,
      competitor: 1,
      positive: 2,
    };
    const statusPriority: Record<string, number> = {
      unassigned: 0,
      pending: 1,
      inProgress: 2,
      done: 3,
      reviewed: 4,
    };
    return items.sort((a, b) => {
      if (statusPriority[a.status] !== statusPriority[b.status]) {
        return statusPriority[a.status] - statusPriority[b.status];
      }
      const catDiff = priority[a.topic.category] - priority[b.topic.category];
      if (catDiff !== 0) return catDiff;
      return a.topic.rank - b.topic.rank;
    });
  };

  const items = getHandoverItems();

  // 生成可复制的交接文本
  const generateHandoverText = (): string => {
    const now = new Date().toLocaleString('zh-CN');
    let text = `【热搜陪跑交接 · ${now}】\n\n`;
    text += `在榜高风险话题：${items.length} 个\n`;
    const unassigned = items.filter((i) => i.status === 'unassigned').length;
    const inProgress = items.filter((i) => i.status === 'inProgress').length;
    const pending = items.filter((i) => i.status === 'pending').length;
    if (unassigned > 0) text += `  · 待分配：${unassigned} 个\n`;
    if (pending > 0) text += `  · 待跟进：${pending} 个\n`;
    if (inProgress > 0) text += `  · 处理中：${inProgress} 个\n`;
    text += '\n---\n\n';

    items.forEach((item, idx) => {
      text += `${idx + 1}. 【${CATEGORY_LABELS[item.topic.category as keyof typeof CATEGORY_LABELS] || item.topic.category}】${item.topic.keyword}\n`;
      text += `   排名：Top ${item.topic.rank} | 热度：${(item.topic.heat / 10000).toFixed(0)}万\n`;
      text += `   状态：${NOTE_STATUS_LABELS[item.status === 'unassigned' ? 'pending' : item.status]}`;
      if (item.status !== 'unassigned') {
        text += ` | 负责人：${ROLE_LABELS[item.ownerRole as keyof typeof ROLE_LABELS] || ''} ${item.ownerName}\n`;
      } else {
        text += ` | 负责人：待分配\n`;
      }
      if (item.lastActionNote) {
        const t = new Date(item.lastActionNote.createdAt);
        const timeStr = `${t.getHours().toString().padStart(2, '0')}:${t.getMinutes().toString().padStart(2, '0')}`;
        text += `   最近动作（${timeStr}）：${item.lastActionNote.content}\n`;
      }
      text += `   卡点：${item.blockReason}\n`;
      text += `   ➡️ 下一步：${item.nextStep}\n\n`;
    });

    text += `请团队优先处理 ⚠️ 待分配 事项，确保每个高风险话题有人盯。`;
    return text;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generateHandoverText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleJump = (hs: HotSearch) => {
    setSelectedTopicId(hs.id);
    setShowLedger(true);
  };

  const statusIcon = (s: HandoverItem['status']) => {
    switch (s) {
      case 'unassigned':
        return <UserX size={12} className="text-danger" />;
      case 'pending':
        return <Clock size={12} className="text-text-muted" />;
      case 'inProgress':
        return <Clock size={12} className="text-warning" />;
      case 'done':
        return <Check size={12} className="text-positive" />;
      case 'reviewed':
        return <Check size={12} className="text-primary" />;
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 p-2 bg-surface border border-border rounded-lg">
        <Handshake size={14} className="text-primary" />
        <span className="text-xs font-semibold text-text-primary">经纪人交接视图</span>
        <span className="text-[10px] text-text-muted">
          {items.length} 个高风险话题
        </span>
        <button
          onClick={handleCopy}
          className={cn(
            'ml-auto inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded border transition-colors',
            copied
              ? 'bg-positive/15 text-positive border-positive/30'
              : 'bg-primary/10 text-primary border-primary/30 hover:bg-primary/15'
          )}
        >
          {copied ? (
            <>
              <Check size={10} />
              已复制
            </>
          ) : (
            <>
              <Copy size={10} />
              一键复制交接
            </>
          )}
        </button>
      </div>

      {items.length > 0 ? (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.topic.id}
              onClick={() => handleJump(item.topic)}
              className="bg-surface border border-border rounded-lg p-2.5 cursor-pointer hover:bg-surface-hover transition-colors group"
            >
              <div className="flex items-start gap-2">
                <div
                  className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5',
                    item.status === 'unassigned'
                      ? 'bg-danger/15'
                      : item.status === 'inProgress'
                      ? 'bg-warning/15'
                      : item.status === 'pending'
                      ? 'bg-text-muted/15'
                      : 'bg-positive/15'
                  )}
                >
                  {statusIcon(item.status)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span
                      className={cn(
                        'text-[10px] px-1.5 py-0.5 rounded border',
                        item.topic.category === 'controversial'
                          ? 'bg-danger/10 text-danger border-danger/30'
                          : item.topic.category === 'competitor'
                          ? 'bg-warning/10 text-warning border-warning/30'
                          : 'bg-positive/10 text-positive border-positive/30'
                      )}
                    >
                      {CATEGORY_LABELS[item.topic.category as keyof typeof CATEGORY_LABELS]}
                    </span>
                    <span className="text-[10px] text-text-muted">
                      Top {item.topic.rank} · {(item.topic.heat / 10000).toFixed(0)}万
                    </span>
                    <span
                      className={cn(
                        'ml-auto text-[10px] px-1.5 py-0.5 rounded border',
                        item.status === 'unassigned'
                          ? 'bg-danger/10 text-danger border-danger/30'
                          : NOTE_STATUS_COLORS[item.status]
                      )}
                    >
                      {item.status === 'unassigned' ? '待分配' : NOTE_STATUS_LABELS[item.status]}
                    </span>
                  </div>

                  <p className="text-xs font-medium text-text-primary truncate group-hover:underline">
                    {item.topic.keyword}
                  </p>

                  <div className="flex items-center gap-1 mt-1">
                    <User size={9} className="text-text-muted" />
                    <span className="text-[10px] text-text-secondary">
                      {item.status === 'unassigned'
                        ? '⚠️ 暂无负责人，请尽快分配'
                        : `${ROLE_LABELS[item.ownerRole as keyof typeof ROLE_LABELS] || ''} ${item.ownerName}`}
                    </span>
                  </div>

                  {item.lastActionNote && (
                    <div className="mt-1.5 p-1.5 rounded bg-background/60">
                      <div className="text-[10px] text-text-muted">
                        {new Date(item.lastActionNote.createdAt).toLocaleTimeString('zh-CN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        {ROLE_LABELS[item.lastActionNote.role]} · {item.lastActionNote.author}
                      </div>
                      <p className="text-[11px] text-text-secondary mt-0.5 line-clamp-2">
                        {item.lastActionNote.content}
                      </p>
                    </div>
                  )}

                  <div className="mt-1.5 space-y-0.5">
                    <div className="flex items-start gap-1">
                      <AlertCircle size={9} className="text-warning mt-0.5 shrink-0" />
                      <span className="text-[10px] text-text-secondary">
                        <span className="text-warning font-medium">卡点：</span>
                        {item.blockReason}
                      </span>
                    </div>
                    <div className="flex items-start gap-1">
                      <ChevronRight size={9} className="text-primary mt-0.5 shrink-0" />
                      <span className="text-[10px] text-text-secondary">
                        <span className="text-primary font-medium">下一步：</span>
                        {item.nextStep}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-text-muted">
          <Handshake size={32} className="opacity-30 mb-2" />
          <p className="text-sm">暂无高风险待交接话题</p>
          <p className="text-xs mt-1">所有话题处置已闭环</p>
        </div>
      )}
    </div>
  );
}
