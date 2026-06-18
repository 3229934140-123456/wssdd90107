import { TopicHeader } from './TopicHeader';
import { TrajectoryChart } from './TrajectoryChart';
import { AnalysisCards } from './AnalysisCards';
import { useAppStore } from '../../store/useAppStore';
import {
  Megaphone,
  MessageSquare,
  AlertTriangle,
  TrendingUp,
  Users,
  Sparkles,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import {
  ROLE_LABELS,
  NOTE_STATUS_COLORS,
  NOTE_STATUS_LABELS,
} from '../../types';
import { cn } from '../../lib/utils';
import type { Note, TrajectoryPoint, HotSearch } from '../../types';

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

  const generateReviewSummary = () => {
    if (!topic) return null;
    const notes = topicNotes;
    const nodes = topic.trajectory.filter((p) => p.event);

    // 最早风险信号
    const firstRisk = nodes.find(
      (p) => p.negativeBinding || p.marketingBurst || p.controlDeformation
    );
    const firstSignal = nodes[0];

    // 首次处置
    const firstAction =
      notes.length > 0
        ? [...notes].sort(
            (a, b) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          )[0]
        : null;

    // 状态统计
    const statusCounts = notes.reduce(
      (acc, n) => {
        acc[n.status] = (acc[n.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    // 整体处置状态
    let overallStatus: 'notStarted' | 'inProgress' | 'done' | 'reviewed' =
      'notStarted';
    if (notes.length > 0) {
      if (statusCounts.reviewed && statusCounts.reviewed === notes.length) {
        overallStatus = 'reviewed';
      } else if (
        statusCounts.done ||
        statusCounts.reviewed ||
        statusCounts.inProgress
      ) {
        overallStatus = 'inProgress';
      }
    }

    // 响应速度（首次信号到首次处置的时间差）
    let responseTimeText = '';
    if (firstSignal && firstAction) {
      const diffMs =
        new Date(firstAction.createdAt).getTime() -
        new Date(firstSignal.time).getTime();
      const diffMins = Math.round(diffMs / 60000);
      if (diffMins < 0) {
        responseTimeText = '处置记录早于监测信号';
      } else if (diffMins < 60) {
        responseTimeText = `${diffMins} 分钟响应`;
      } else {
        responseTimeText = `${Math.floor(diffMins / 60)} 小时 ${diffMins % 60} 分钟响应`;
      }
    }

    // 参与角色
    const roles = [...new Set(notes.map((n) => n.role))];
    const roleNames = roles.map((r) => ROLE_LABELS[r]).join('、');

    // 风险等级判断
    const isHighRisk = topic.category === 'controversial' && topic.rank <= 15;
    const riskText = topic.category === 'controversial'
      ? isHighRisk
        ? '高风险争议话题'
        : '中低风险争议'
      : topic.category === 'positive'
      ? '正向传播话题'
      : '竞品动态监测';

    // 组装结论段落
    const parts: string[] = [];

    if (firstSignal) {
      const time = new Date(firstSignal.time).toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
      });
      parts.push(
        `${time} 首次监测到「${firstSignal.event}」，排名第 ${firstSignal.rank} 位。`
      );
    }

    if (firstRisk && firstRisk !== firstSignal) {
      const riskTime = new Date(firstRisk.time).toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const signals: string[] = [];
      if (firstRisk.negativeBinding) signals.push('负面词绑定');
      if (firstRisk.marketingBurst) signals.push('营销号集中');
      if (firstRisk.controlDeformation) signals.push('控评词变形');
      parts.push(
        `${riskTime} 出现首批伴随信号：${signals.join('、')}，风险等级升级。`
      );
    }

    if (firstAction) {
      const actionTime = new Date(
        firstAction.createdAt
      ).toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
      });
      parts.push(
        `${actionTime} ${ROLE_LABELS[firstAction.role]}（${firstAction.author}）首次介入处置，${responseTimeText}。`
      );
    }

    if (notes.length > 0) {
      const statusParts: string[] = [];
      if (statusCounts.pending)
        statusParts.push(`${statusCounts.pending} 项待跟进`);
      if (statusCounts.inProgress)
        statusParts.push(`${statusCounts.inProgress} 项处理中`);
      if (statusCounts.done) statusParts.push(`${statusCounts.done} 项已完成`);
      if (statusCounts.reviewed)
        statusParts.push(`${statusCounts.reviewed} 项已复盘`);
      parts.push(
        `当前共 ${notes.length} 条处置记录，${roleNames} 协同推进，${statusParts.join('，')}。`
      );
    } else {
      parts.push('暂无团队处置记录，建议尽快介入。');
    }

    // 最终结论
    let conclusion = '';
    if (overallStatus === 'reviewed') {
      conclusion = '✅ 处置已完成复盘，流程闭环。';
    } else if (overallStatus === 'inProgress') {
      conclusion = '⏳ 处置进行中，需持续跟进未完成事项。';
    } else if (overallStatus === 'notStarted' && topic.category === 'controversial') {
      conclusion = '⚠️ 争议话题尚未处置，建议立即响应。';
    } else {
      conclusion = '📊 话题监测中，持续观察走势。';
    }

    return {
      parts,
      conclusion,
      riskText,
      totalNotes: notes.length,
      responseTimeText,
      roleNames,
      overallStatus,
    };
  };

  const reviewSummary = generateReviewSummary();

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

              {/* 智能复盘结论 */}
              {reviewSummary && (
                <div className="mb-4 p-3 rounded-lg bg-gradient-to-r from-primary/5 to-warning/5 border border-primary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles size={14} className="text-primary" />
                    <span className="text-xs font-semibold text-text-primary">
                      智能复盘结论
                    </span>
                    <span
                      className={cn(
                        'ml-auto text-[10px] px-2 py-0.5 rounded',
                        reviewSummary.overallStatus === 'reviewed'
                          ? 'bg-positive/15 text-positive'
                          : reviewSummary.overallStatus === 'inProgress'
                          ? 'bg-warning/15 text-warning'
                          : 'bg-text-muted/15 text-text-muted'
                      )}
                    >
                      {reviewSummary.riskText}
                    </span>
                  </div>

                  <div className="space-y-1.5 mb-2">
                    {reviewSummary.parts.map((p, idx) => (
                      <p
                        key={idx}
                        className="text-xs text-text-secondary leading-relaxed"
                      >
                        <span className="text-text-muted mr-1">{idx + 1}.</span>
                        {p}
                      </p>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-border/60 flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-1 text-[10px] text-text-muted">
                      <Clock size={10} />
                      响应速度：
                      <span className="text-text-secondary font-medium">
                        {reviewSummary.responseTimeText || '待评估'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-text-muted">
                      <Users size={10} />
                      参与角色：
                      <span className="text-text-secondary font-medium">
                        {reviewSummary.roleNames || '暂无'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-text-muted">
                      <CheckCircle2 size={10} />
                      处置量：
                      <span className="text-text-secondary font-medium">
                        {reviewSummary.totalNotes} 条
                      </span>
                    </div>
                  </div>

                  <p
                    className={cn(
                      'text-xs font-medium mt-2 pt-2 border-t border-border/60',
                      reviewSummary.overallStatus === 'reviewed'
                        ? 'text-positive'
                        : reviewSummary.overallStatus === 'inProgress'
                        ? 'text-warning'
                        : reviewSummary.overallStatus === 'notStarted' &&
                          topic?.category === 'controversial'
                        ? 'text-danger'
                        : 'text-text-secondary'
                    )}
                  >
                    {reviewSummary.conclusion}
                  </p>
                </div>
              )}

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
