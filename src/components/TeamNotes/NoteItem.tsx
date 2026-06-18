import { useState } from 'react';
import { Clock, ChevronDown, Check } from 'lucide-react';
import type { Note, NoteStatus } from '../../types';
import { ROLE_LABELS, NOTE_STATUS_LABELS, NOTE_STATUS_COLORS } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../lib/utils';

interface NoteItemProps {
  note: Note;
  showRole?: boolean;
}

const roleColors = {
  promotion: 'bg-primary/10 text-primary border-primary/30',
  business: 'bg-warning/10 text-warning border-warning/30',
  fanOperation: 'bg-positive/10 text-positive border-positive/30',
};

const roleAvatarColors = {
  promotion: 'from-primary to-cyan-500',
  business: 'from-warning to-orange-500',
  fanOperation: 'from-positive to-emerald-400',
};

const statusOrder: NoteStatus[] = ['pending', 'inProgress', 'done', 'reviewed'];

export function NoteItem({ note, showRole = false }: NoteItemProps) {
  const { updateNoteStatus } = useAppStore();
  const [showDropdown, setShowDropdown] = useState(false);

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return '刚刚';
    if (diffMins < 60) return `${diffMins}分钟前`;
    if (diffMins < 1440) {
      return `${Math.floor(diffMins / 60)}小时前`;
    }
    return date.toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-surface border border-border rounded-lg p-3 animate-float-up relative">
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'w-8 h-8 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-xs font-bold shrink-0',
            roleAvatarColors[note.role]
          )}
        >
          {note.author.charAt(0)}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-sm font-medium text-text-primary">{note.author}</span>
            {showRole && (
              <span
                className={cn(
                  'text-[10px] px-1.5 py-0.5 rounded border',
                  roleColors[note.role]
                )}
              >
                {ROLE_LABELS[note.role]}
              </span>
            )}

            {/* 状态选择器 */}
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className={cn(
                  'inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded border transition-colors',
                  NOTE_STATUS_COLORS[note.status]
                )}
              >
                {NOTE_STATUS_LABELS[note.status]}
                <ChevronDown size={10} />
              </button>

              {showDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowDropdown(false)}
                  />
                  <div className="absolute right-0 top-6 z-20 bg-surface border border-border rounded-lg shadow-xl overflow-hidden min-w-[110px]">
                    {statusOrder.map((s) => (
                      <button
                        key={s}
                        onClick={() => {
                          updateNoteStatus(note.id, s);
                          setShowDropdown(false);
                        }}
                        className={cn(
                          'w-full flex items-center justify-between px-3 py-1.5 text-xs transition-colors',
                          note.status === s
                            ? 'bg-primary/10 text-primary'
                            : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
                        )}
                      >
                        <span>{NOTE_STATUS_LABELS[s]}</span>
                        {note.status === s && <Check size={12} />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <span className="ml-auto text-xs text-text-muted flex items-center gap-1">
              <Clock size={10} />
              {formatTime(note.createdAt)}
            </span>
          </div>

          <p className="text-sm text-text-secondary leading-relaxed">{note.content}</p>

          {note.actionTags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {note.actionTags.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
