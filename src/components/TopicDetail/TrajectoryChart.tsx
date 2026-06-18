import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  CartesianGrid,
} from 'recharts';
import { useAppStore } from '../../store/useAppStore';

export function TrajectoryChart() {
  const getSelectedTopic = useAppStore((state) => state.getSelectedTopic);
  const topic = getSelectedTopic();

  if (!topic) {
    return (
      <div className="h-48 flex items-center justify-center text-text-muted text-sm">
        请选择热搜查看轨迹
      </div>
    );
  }

  const chartData = topic.trajectory.map((point) => {
    const date = new Date(point.time);
    return {
      time: date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      heat: Math.round(point.heat / 10000),
      rank: point.rank,
      event: point.event,
    };
  });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-surface border border-border rounded-lg p-3 shadow-lg">
          <p className="text-text-primary text-sm font-medium mb-1">{label}</p>
          <p className="text-xs text-text-secondary">
            热度：<span className="text-primary font-mono">{data.heat}万</span>
          </p>
          <p className="text-xs text-text-secondary">
            排名：<span className="text-warning font-mono">第{data.rank}位</span>
          </p>
          {data.event && (
            <p className="text-xs text-positive mt-1">{data.event}</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-4">
      <h3 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
        <span className="w-1 h-4 bg-primary rounded-full"></span>
        升榜轨迹
      </h3>

      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="heatGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis
              dataKey="time"
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}万`}
              width={40}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="heat"
              stroke="#3B82F6"
              strokeWidth={2}
              fill="url(#heatGradient)"
              dot={(props: any) => {
                if (props.payload.event) {
                  return (
                    <circle
                      cx={props.cx}
                      cy={props.cy}
                      r={5}
                      fill="#10B981"
                      stroke="#fff"
                      strokeWidth={2}
                    />
                  );
                }
                return null;
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center gap-4 mt-2 text-xs text-text-muted">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-positive"></span>
          关键节点
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-primary"></span>
          热度变化
        </div>
      </div>
    </div>
  );
}
