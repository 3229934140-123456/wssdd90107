import { useAppStore } from '../../store/useAppStore';
import { RoleTabs } from './RoleTabs';
import { NoteInput } from './NoteInput';
import { NoteItem } from './NoteItem';
import { LedgerView } from './LedgerView';
import { MessageSquare } from 'lucide-react';

export function TeamNotes() {
  const {
    activeRole,
    setActiveRole,
    showLedger,
    selectedTopicId,
    getNotesByRole,
    getSelectedTopic,
  } = useAppStore();

  const topic = getSelectedTopic();
  const roleNotes = selectedTopicId ? getNotesByRole(selectedTopicId, activeRole) : [];

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="p-3 border-b border-border">
        <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
          <span className="w-1 h-5 bg-warning rounded-full"></span>
          团队批注
        </h2>
      </div>

      <div className="p-3 space-y-3">
        <RoleTabs activeRole={activeRole} onRoleChange={setActiveRole} />

        {topic && (
          <div className="text-xs text-text-muted bg-surface/50 rounded-lg px-3 py-2">
            当前话题：
            <span className="text-text-secondary font-medium">#{topic.keyword}#</span>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-3">
        {selectedTopicId ? (
          showLedger ? (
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

      {selectedTopicId && !showLedger && (
        <div className="p-3 pt-0">
          <NoteInput role={activeRole} />
        </div>
      )}
    </div>
  );
}
