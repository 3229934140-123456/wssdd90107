import { TopicHeader } from './TopicHeader';
import { TrajectoryChart } from './TrajectoryChart';
import { AnalysisCards } from './AnalysisCards';
import { useAppStore } from '../../store/useAppStore';
import { Megaphone, MessageSquare, AlertTriangle, TrendingUp, Users } from 'lucide-react';
import { ROLE_LABELS, NOTE_STATUS_COLORS, NOTE_STATUS_LABELS } from '../../types';
import { cn } from '../../lib/utils';
import type { Note, TrajectoryPoint } from '../../types';

type TimelineEvent =
  | { type: 'node'; data: TrajectoryPoint }
  | { type: 'note'; data: Note };

const roleColors = {
  promotion: 'from-primary to-cyan-500',
  business: 'from-warning to-orange-500',
  fanOperation: 'from-positive to-emerald-400',
};

export function TopicDetail() {
  const { getSelectedTopic, getNotesByTopic, selectedTopicId } = useAppStore();
  const topic = getSelectedTopic();
  const topicNotes = selectedTopicId ? getNotesByTopic(selectedTopicId) : [];

  const getReviewTimeline = (): TimelineEvent[] => {
    if (!topic) return [];
    const events: TimelineEvent[] = [];
    topic.trajectory
      .filter((p) => p.event)
      .forEach((p) => events.push({ type: 'node', data: p }));
    topicNotes.forEach((n) => events.push({ type: 'note', data: n }));
    return events.sort((a, b) => {
      const ta =
        a.type === 'node'
          ? new Date(a.data.time).getTime()
          : new Date(a.data.createdAt).getTime();
      const tb =
        b.type === 'node'
          ? new Date(b.data.time).getTime()
          : new Date(b.data.createdAt).getTime();
      return ta - tb;
    });
  };

  const timeline = getReviewTimeline();

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="p-3 border-b border-border">
        <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
          <span className="w-1 h-5 bg-positive rounded-full"></span>
          话题详情
        </h2>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
        {topic ? (
          <>
            <TopicHeader />
            <TrajectoryChart />
            <AnalysisCards />

            <div className="bg-surface border border-border rounded-xl p-4">
              <h3 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
                <span className="w-1 h-4 bg-warning rounded-full"></span>
                关键节点时间线
                <span className="ml-auto flex items-center gap-3 text-[10px] text-text-muted font-normal">
                  <span className="flex items-center gap-1">
                    <Megaphone size={10} className="text-warning" />
                    营销号集中
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare size={10} className="text-positive" />
                    控评词变形
                  </span>
                  <span className="flex items-center gap-1">
                    <AlertTriangle size={10} className="text-danger" />
                    负面词绑定
                  </span>
                </span>
              </h3>

              <div className="space-y-3">
                {topic.trajectory
                  .filter((p) => p.event)
                  .map((point, idx, arr) => {
                    const date = new Date(point.time);
                    return (
                      <div key={idx} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div
                            className={cn(
                              'w-3 h-3 rounded-full ring-4',
                              point.negativeBinding
                                ? 'bg-danger ring-danger/20'
                                : point.controlDeformation
                                ? 'bg-positive ring-positive/20'
                                : point.marketingBurst
                                ? 'bg-warning ring-warning/20'
                                : 'bg-primary ring-primary/20'
                            )}
                          ></div>
                          {idx < arr.length - 1 && (
                            <div className="w-px flex-1 bg-border mt-1"></div>
                          )}
                        </div>
                        <div className="pb-3 flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs text-text-muted font-mono">
                              {date.toLocaleTimeString('zh-CN', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            <div className="flex items-center gap-1">
                              {point.marketingBurst && (
                                <span
                                  title="营销号集中发帖"
                                  className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-warning/10 text-warning"
                                >
                                  <Megaphone size={10} />
                                </span>
                              )}
                              {point.controlDeformation && (
                                <span
                                  title="控评词开始变形"
                                  className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-positive/10 text-positive"
                                >
                                  <MessageSquare size={10} />
                                </span>
                              )}
                              {point.negativeBinding && (
                                <span
                                  title="负面词与艺人绑定"
                                  className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-danger/10 text-danger"
                                >
                                  <AlertTriangle size={10} />
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-sm text-text-primary font-medium">
                            {point.event}
                          </div>
                          <div className="text-xs text-text-secondary mt-0.5 mb-1.5">
                            排名第{point.rank}位 · 热度{(point.heat / 10000).toFixed(1)}万
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {point.marketingBurst && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-warning/10 text-warning">
                                📣 营销号集中发帖
                              </span>
                            )}
                            {point.controlDeformation && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-positive/10 text-positive">
                                💬 控评词出现变形
                              </span>
                            )}
                            {point.negativeBinding && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-danger/10 text-danger">
                                ⚠️ 负面词开始绑定艺人名
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* 复盘摘要：关键节点 + 团队动作 合并时间线 */}
            <div className="bg-surface border border-border rounded-xl p-4">
              <h3 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
                <span className="w-1 h-4 bg-danger rounded-full"></span>
                复盘摘要 · 完整处置时间线
                <span className="ml-auto text-[10px] text-text-muted font-normal">
                  升榜信号与团队动作合并呈现
                </span>
              </h3>

              {timeline.length > 0 ? (
                <div className="space-y-3">
                  {timeline.map((evt, idx) => {
                    const isLast = idx === timeline.length - 1;
                    if (evt.type === 'node') {
                      const date = new Date(evt.data.time);
                      return (
                        <div key={`node-${idx}`} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center shrink-0">
                              <TrendingUp size={12} className="text-primary" />
                            </div>
                            {!isLast && (
                              <div className="w-px flex-1 bg-border mt-1"></div>
                            )}
                          </div>
                          <div className="pb-3 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs px-1.5 py-0.5 rounded bg-primary/10 text-primary font-medium">
                                话题信号
                              </span>
                              <span className="text-xs text-text-muted font-mono">
                                {date.toLocaleTimeString('zh-CN', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <div className="text-sm text-text-primary font-medium">
                              {evt.data.event}
                            </div>
                            <div className="text-xs text-text-secondary mt-0.5">
                              排名第{evt.data.rank}位 · 热度
                              {(evt.data.heat / 10000).toFixed(1)}万
                            </div>
                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                              {evt.data.marketingBurst && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-warning/10 text-warning">
                                  📣 营销号集中
                                </span>
                              )}
                              {evt.data.controlDeformation && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-positive/10 text-positive">
                                  💬 控评词变形
                                </span>
                              )}
                              {evt.data.negativeBinding && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-danger/10 text-danger">
                                  ⚠️ 负面词绑定
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    }
                    const note = evt.data;
                    const date = new Date(note.createdAt);
                    return (
                      <div key={`note-${note.id}`} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div
                            className={cn(
                              'w-7 h-7 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-[10px] font-bold shrink-0',
                              roleColors[note.role]
                            )}
                          >
                            <Users size={12} />
                          </div>
                          {!isLast && <div className="w-px flex-1 bg-border mt-1"></div>}
                        </div>
                        <div className="pb-3 flex-1">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span
                              className={cn(
                                'text-xs px-1.5 py-0.5 rounded border font-medium',
                                NOTE_STATUS_COLORS[note.status]
                              )}
                            >
                              {NOTE_STATUS_LABELS[note.status]}
                            </span>
                            <span className="text-xs text-text-secondary">
                              {ROLE_LABELS[note.role]} · {note.author}
                            </span>
                            <span className="text-xs text-text-muted font-mono">
                              {date.toLocaleTimeString('zh-CN', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <div className="text-sm text-text-secondary leading-relaxed">
                            {note.content}
                          </div>
                          {note.actionTags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {note.actionTags.map((tag, i) => (
                                <span
                                  key={i}
                                  className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center text-text-muted py-6 text-xs">
                  暂无复盘数据，添加团队批注后可在此查看完整处置时间线
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-text-muted">
            <div className="w-16 h-16 rounded-full bg-surface border border-border flex items-center justify-center mb-3">
              <svg
                className="w-8 h-8 opacity-50"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <p className="text-sm">请从左侧选择一条热搜</p>
            <p className="text-xs mt-1">查看话题的详细数据和分析</p>
          </div>
        )}
      </div>
    </div>
  );
}
