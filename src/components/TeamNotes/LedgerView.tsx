import { useAppStore } from '../../store/useAppStore';
import { NoteItem } from './NoteItem';
import { FileText, Filter } from 'lucide-react';
import { NOTE_STATUS_LABELS, NOTE_STATUS_COLORS } from '../../types';
import type { NoteStatus } from '../../types';
import { cn } from '../../lib/utils';

export function LedgerView() {
  const {
    selectedTopicId,
    getNotesByTopic,
    ledgerStatusFilter,
    setLedgerStatusFilter,
  } = useAppStore();

  if (!selectedTopicId) {
    return null;
  }

  const allNotes = getNotesByTopic(selectedTopicId);
  const notes =
    ledgerStatusFilter === 'all'
      ? allNotes
      : allNotes.filter((n) => n.status === ledgerStatusFilter);

  const filters: Array<{ key: NoteStatus | 'all'; label: string }> = [
    { key: 'all', label: `全部 (${allNotes.length})` },
    { key: 'pending', label: `待跟进 (${allNotes.filter((n) => n.status === 'pending').length})` },
    { key: 'inProgress', label: `处理中 (${allNotes.filter((n) => n.status === 'inProgress').length})` },
    { key: 'done', label: `已处理 (${allNotes.filter((n) => n.status === 'done').length})` },
    { key: 'reviewed', label: `已复盘 (${allNotes.filter((n) => n.status === 'reviewed').length})` },
  ];

  const groupedByDate = notes.reduce((groups, note) => {
    const date = new Date(note.createdAt).toLocaleDateString('zh-CN', {
      month: 'long',
      day: 'numeric',
    });
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(note);
    return groups;
  }, {} as Record<string, typeof notes>);

  return (
    <div className="space-y-3">
      {/* 状态筛选条 */}
      <div className="flex items-center gap-1 p-1 bg-surface border border-border rounded-lg overflow-x-auto">
        <Filter size={12} className="text-text-muted ml-1 shrink-0" />
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setLedgerStatusFilter(f.key)}
            className={cn(
              'shrink-0 px-2 py-1 rounded text-[10px] whitespace-nowrap transition-colors',
              ledgerStatusFilter === f.key
                ? f.key === 'all'
                  ? 'bg-primary/15 text-primary border border-primary/30'
                  : NOTE_STATUS_COLORS[f.key as NoteStatus] + ' border'
                : 'text-text-muted hover:text-text-secondary hover:bg-surface-hover'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {Object.keys(groupedByDate).length > 0 ? (
        Object.entries(groupedByDate).map(([date, dayNotes]) => (
          <div key={date}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-primary"></div>
              <span className="text-sm font-medium text-text-primary">{date}</span>
              <span className="text-xs text-text-muted">{dayNotes.length} 条记录</span>
            </div>

            <div className="ml-4 space-y-2 border-l-2 border-border pl-4">
              {dayNotes.map((note, idx) => (
                <div key={note.id} className="relative">
                  <div
                    className={cn(
                      'absolute -left-[25px] top-3 w-3 h-3 rounded-full bg-surface border-2',
                      note.status === 'pending'
                        ? 'border-text-muted'
                        : note.status === 'inProgress'
                        ? 'border-warning'
                        : note.status === 'done'
                        ? 'border-positive'
                        : 'border-primary'
                    )}
                  ></div>
                  <NoteItem note={note} showRole />
                </div>
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-text-muted">
          <FileText size={32} className="opacity-30 mb-2" />
          <p className="text-sm">暂无符合条件的处置记录</p>
          <p className="text-xs mt-1">
            {ledgerStatusFilter === 'all'
              ? '添加批注生成处置台账'
              : '切换筛选条件查看其他记录'}
          </p>
        </div>
      )}
    </div>
  );
}
