import { useAppStore } from '../../store/useAppStore';
import { RoleTabs } from './RoleTabs';
import { NoteInput } from './NoteInput';
import { NoteItem } from './NoteItem';
import { LedgerView } from './LedgerView';
import { HandoverView } from './HandoverView';
import {
  MessageSquare,
  FileText,
  Handshake,
  List,
} from 'lucide-react';
import { cn } from '../../lib/utils';

type ViewMode = 'role' | 'ledger' | 'handover';

export function TeamNotes() {
  const {
    activeRole,
    setActiveRole,
    showLedger,
    showHandover,
    setShowLedger,
    setShowHandover,
    selectedTopicId,
    getNotesByRole,
    getSelectedTopic,
  } = useAppStore();

  const topic = getSelectedTopic();
  const roleNotes = selectedTopicId ? getNotesByRole(selectedTopicId, activeRole) : [];

  const viewMode: ViewMode = showHandover ? 'handover' : showLedger ? 'ledger' : 'role';

  const handleSwitchView = (mode: ViewMode) => {
    if (mode === 'role') {
      setShowLedger(false);
      setShowHandover(false);
    } else if (mode === 'ledger') {
      setShowLedger(true);
    } else if (mode === 'handover') {
      setShowHandover(true);
    }
  };

  const viewTabs: Array<{ key: ViewMode; label: string; icon: typeof MessageSquare }> = [
    { key: 'role', label: '按角色', icon: MessageSquare },
    { key: 'ledger', label: '台账', icon: FileText },
    { key: 'handover', label: '交接', icon: Handshake },
  ];

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="p-3 border-b border-border">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
            <span className="w-1 h-5 bg-warning rounded-full"></span>
            团队批注
          </h2>
        </div>

        {/* 视图切换 Tab */}
        <div className="mt-3 flex items-center gap-1 p-1 bg-surface border border-border rounded-lg">
          {viewTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => handleSwitchView(tab.key)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded text-xs font-medium transition-colors',
                  viewMode === tab.key
                    ? 'bg-primary/15 text-primary'
                    : 'text-text-muted hover:text-text-secondary'
                )}
              >
                <Icon size={12} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 交接视图独立渲染，不依赖选中话题 */}
      {viewMode === 'handover' ? (
        <div className="flex-1 min-h-0 overflow-y-auto p-3">
          <HandoverView />
        </div>
      ) : (
        <>
          {viewMode === 'role' && (
            <div className="p-3 space-y-3 border-b border-border">
              <RoleTabs activeRole={activeRole} onRoleChange={setActiveRole} />
              {topic && (
                <div className="text-xs text-text-muted bg-surface/50 rounded-lg px-3 py-2 flex items-center gap-1.5">
                  <List size={11} />
                  当前话题：
                  <span className="text-text-secondary font-medium">#{topic.keyword}#</span>
                </div>
              )}
            </div>
          )}

          <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-3 pt-3">
            {selectedTopicId ? (
              viewMode === 'ledger' ? (
                <LedgerView />
              ) : (
                <div className="space-y-2">
                  {roleNotes.length > 0 ? (
                    roleNotes.map((note) => <NoteItem key={note.id} note={note} />)
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-text-muted">
                      <MessageSquare size={32} className="opacity-30 mb-2" />
                      <p className="text-sm">暂无批注记录</p>
                      <p className="text-xs mt-1">添加第一条批注开始记录</p>
                    </div>
                  )}
                </div>
              )
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-text-muted">
                <MessageSquare size={32} className="opacity-30 mb-2" />
                <p className="text-sm">请选择一条热搜</p>
                <p className="text-xs mt-1">查看和添加团队批注</p>
              </div>
            )}
          </div>

          {selectedTopicId && viewMode === 'role' && (
            <div className="p-3 pt-0">
              <NoteInput role={activeRole} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
