import { Megaphone, MessageSquare, AlertTriangle, TrendingUp, Minus, TrendingDown } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../lib/utils';

export function AnalysisCards() {
  const getSelectedTopic = useAppStore((state) => state.getSelectedTopic);
  const topic = getSelectedTopic();

  if (!topic) {
    return null;
  }

  const concentrationLabels = {
    low: { text: '低', color: 'text-positive' },
    medium: { text: '中', color: 'text-warning' },
    high: { text: '高', color: 'text-danger' },
  };

  const bindingTrendConfig = {
    rising: { icon: TrendingUp, color: 'text-danger', label: '上升' },
    stable: { icon: Minus, color: 'text-text-muted', label: '平稳' },
    falling: { icon: TrendingDown, color: 'text-positive', label: '下降' },
  };

  const trendConfig = bindingTrendConfig[topic.negativeWordInfo.bindingTrend];
  const TrendIcon = trendConfig.icon;

  return (
    <div className="grid grid-cols-3 gap-3">
      {/* 营销号监测 */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-warning/10 flex items-center justify-center">
            <Megaphone size={16} className="text-warning" />
          </div>
          <h4 className="text-sm font-semibold text-text-primary">营销号监测</h4>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-text-muted">参与账号数</span>
            <span className="text-lg font-bold font-mono text-warning">
              {topic.marketingInfo.totalAccounts}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-xs text-text-muted">集中程度</span>
            <span className={cn('text-sm font-medium', concentrationLabels[topic.marketingInfo.concentrationLevel].color)}>
              {concentrationLabels[topic.marketingInfo.concentrationLevel].text}
            </span>
          </div>

          <div className="pt-2 border-t border-border">
            <p className="text-xs text-text-muted mb-1.5">典型账号：</p>
            <div className="flex flex-wrap gap-1">
              {topic.marketingInfo.samplePosts.slice(0, 3).map((account, idx) => (
                <span
                  key={idx}
                  className="text-xs px-1.5 py-0.5 rounded bg-warning/10 text-warning"
                >
                  {account}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 粉丝控评分析 */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-positive/10 flex items-center justify-center">
            <MessageSquare size={16} className="text-positive" />
          </div>
          <h4 className="text-sm font-semibold text-text-primary">控评分析</h4>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-text-muted">变形率</span>
            <span className="text-lg font-bold font-mono text-positive">
              {topic.controlCommentInfo.deformationRate}%
            </span>
          </div>

          <div className="pt-2 border-t border-border">
            <p className="text-xs text-text-muted mb-1.5">主力控评词：</p>
            <div className="flex flex-wrap gap-1">
              {topic.controlCommentInfo.mainTags.slice(0, 3).map((tag, idx) => (
                <span
                  key={idx}
                  className="text-xs px-1.5 py-0.5 rounded bg-positive/10 text-positive truncate max-w-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {topic.controlCommentInfo.deformedTags.length > 0 && (
            <div className="pt-2 border-t border-border">
              <p className="text-xs text-text-muted mb-1.5">变形词变体：</p>
              <div className="flex flex-wrap gap-1">
                {topic.controlCommentInfo.deformedTags.slice(0, 2).map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-1.5 py-0.5 rounded bg-text-muted/10 text-text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 负面词绑定 */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-danger/10 flex items-center justify-center">
            <AlertTriangle size={16} className="text-danger" />
          </div>
          <h4 className="text-sm font-semibold text-text-primary">负面词绑定</h4>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-text-muted">绑定指数</span>
            <div className="flex items-center gap-1">
              <TrendIcon size={14} className={trendConfig.color} />
              <span className="text-lg font-bold font-mono text-danger">
                {topic.negativeWordInfo.bindingScore}
              </span>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-xs text-text-muted">趋势</span>
            <span className={cn('text-sm font-medium', trendConfig.color)}>
              {trendConfig.label}
            </span>
          </div>

          {topic.negativeWordInfo.words.length > 0 ? (
            <div className="pt-2 border-t border-border">
              <p className="text-xs text-text-muted mb-1.5">高关联负面词：</p>
              <div className="flex flex-wrap gap-1">
                {topic.negativeWordInfo.words.slice(0, 4).map((word, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-1.5 py-0.5 rounded bg-danger/10 text-danger"
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="pt-2 border-t border-border">
              <p className="text-xs text-positive">暂无明显负面关联</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
