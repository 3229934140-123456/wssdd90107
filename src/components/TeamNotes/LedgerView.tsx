import { useAppStore } from '../../store/useAppStore';
import { NoteItem } from './NoteItem';
import { FileText } from 'lucide-react';

export function LedgerView() {
  const { selectedTopicId, getNotesByTopic } = useAppStore();

  if (!selectedTopicId) {
    return null;
  }

  const notes = getNotesByTopic(selectedTopicId);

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
    <div className="space-y-4">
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
                  <div className="absolute -left-[25px] top-3 w-3 h-3 rounded-full bg-surface border-2 border-primary"></div>
                  <NoteItem note={note} showRole />
                </div>
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-text-muted">
          <FileText size={32} className="opacity-30 mb-2" />
          <p className="text-sm">暂无处置记录</p>
          <p className="text-xs mt-1">添加批注生成处置台账</p>
        </div>
      )}
    </div>
  );
}
