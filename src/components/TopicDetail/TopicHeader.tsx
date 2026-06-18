import { TrendingUp, TrendingDown, Minus, Clock, Trophy, Megaphone } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../lib/utils';

export function TopicHeader() {
  const getSelectedTopic = useAppStore((state) => state.getSelectedTopic);
  const topic = getSelectedTopic();

  if (!topic) {
    return (
      <div className="p-4 bg-surface border border-border rounded-xl">
        <p className="text-text-muted text-sm">请选择一条热搜查看详情</p>
      </div>
    );
  }

  const formatHeat = (heat: number) => {
    if (heat >= 10000) {
      return (heat / 10000).toFixed(1) + '万';
    }
    return heat.toString();
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  const getDuration = (firstSeen: string) => {
    const now = new Date();
    const start = new Date(firstSeen);
    const diffMs = now.getTime() - start.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) {
      return `${diffMins}分钟`;
    }
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return `${hours}小时${mins}分`;
  };

  const categoryColors = {
    positive: 'text-positive',
    controversial: 'text-danger',
    competitor: 'text-warning',
  };

  const TrendIcon = topic.trend === 'up' ? TrendingUp : topic.trend === 'down' ? TrendingDown : Minus;
  const trendColor = topic.trend === 'up' ? 'text-danger' : topic.trend === 'down' ? 'text-positive' : 'text-text-muted';

  return (
    <div className="p-4 bg-surface border border-border rounded-xl">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-bold text-text-primary mb-2 truncate">
            #{topic.keyword}#
          </h2>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5">
              <Trophy size={14} className={categoryColors[topic.category]} />
              <span className="text-text-secondary">
                当前排名：
                <span className={cn('font-bold font-mono', categoryColors[topic.category])}>
                  第{topic.rank}位
                </span>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <TrendIcon size={14} className={trendColor} />
              <span className={trendColor}>
                {topic.trend === 'up' ? '上升中' : topic.trend === 'down' ? '下降中' : '持平'}
              </span>
            </div>
            {topic.isMarketing && (
              <div className="flex items-center gap-1 text-warning">
                <Megaphone size={14} />
                <span className="text-xs">营销号推动</span>
              </div>
            )}
          </div>
        </div>

        <div className="text-right shrink-0 ml-4">
          <div className="text-2xl font-bold font-mono text-primary">
            {formatHeat(topic.heat)}
          </div>
          <div className="text-xs text-text-muted">热度值</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border">
        <div className="text-center">
          <div className="text-lg font-bold font-mono text-text-primary">
            第{topic.peakRank}位
          </div>
          <div className="text-xs text-text-muted">峰值排名</div>
        </div>
        <div className="text-center border-x border-border">
          <div className="text-lg font-bold font-mono text-text-primary">
            {formatTime(topic.firstSeen)}
          </div>
          <div className="text-xs text-text-muted">首次上榜</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold font-mono text-text-primary flex items-center justify-center gap-1">
            <Clock size={14} className="text-primary" />
            {getDuration(topic.firstSeen)}
          </div>
          <div className="text-xs text-text-muted">在榜时长</div>
        </div>
      </div>
    </div>
  );
}
