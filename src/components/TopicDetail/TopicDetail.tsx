import { TopicHeader } from './TopicHeader';
import { TrajectoryChart } from './TrajectoryChart';
import { AnalysisCards } from './AnalysisCards';
import { useAppStore } from '../../store/useAppStore';

export function TopicDetail() {
  const getSelectedTopic = useAppStore((state) => state.getSelectedTopic);
  const topic = getSelectedTopic();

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
              </h3>

              <div className="space-y-3">
                {topic.trajectory
                  .filter((p) => p.event)
                  .map((point, idx) => {
                    const date = new Date(point.time);
                    return (
                      <div key={idx} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className="w-3 h-3 rounded-full bg-primary ring-4 ring-primary/20"></div>
                          {idx < topic.trajectory.filter((p) => p.event).length - 1 && (
                            <div className="w-px flex-1 bg-border mt-1"></div>
                          )}
                        </div>
                        <div className="pb-3">
                          <div className="text-xs text-text-muted font-mono">
                            {date.toLocaleTimeString('zh-CN', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                          <div className="text-sm text-text-primary font-medium">
                            {point.event}
                          </div>
                          <div className="text-xs text-text-secondary mt-0.5">
                            排名第{point.rank}位 · 热度{(point.heat / 10000).toFixed(1)}万
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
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
