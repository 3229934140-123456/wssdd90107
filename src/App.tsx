import { ArtistBoard } from '@/components/ArtistBoard/ArtistBoard';
import { TopicDetail } from '@/components/TopicDetail/TopicDetail';
import { TeamNotes } from '@/components/TeamNotes/TeamNotes';
import { Activity, Radar } from 'lucide-react';

export default function App() {
  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* 顶部状态栏 */}
      <header className="h-12 border-b border-border flex items-center justify-between px-4 bg-surface/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-cyan-500 flex items-center justify-center">
            <Radar size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-text-primary">热搜陪跑监测器</h1>
            <p className="text-[10px] text-text-muted">娱乐经纪团队专用 · 实时舆情监测</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-positive animate-pulse"></div>
            <span className="text-xs text-text-secondary">实时监测中</span>
          </div>
          <div className="text-xs text-text-muted font-mono">
            {new Date().toLocaleString('zh-CN', {
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-text-muted">
            <Activity size={14} className="text-positive" />
            <span>综艺播出夜</span>
          </div>
        </div>
      </header>

      {/* 三窗口主体 */}
      <main className="flex-1 min-h-0 flex gap-0">
        {/* 艺人看板 - 左侧 */}
        <div className="w-[32%] min-w-[380px] border-r border-border flex flex-col">
          <ArtistBoard />
        </div>

        {/* 话题详情 - 中间 */}
        <div className="flex-1 min-w-0 border-r border-border flex flex-col">
          <TopicDetail />
        </div>

        {/* 团队批注 - 右侧 */}
        <div className="w-[28%] min-w-[320px] flex flex-col">
          <TeamNotes />
        </div>
      </main>
    </div>
  );
}
