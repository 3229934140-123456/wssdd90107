import { useState } from 'react';
import { Send, Plus, X } from 'lucide-react';
import type { RoleType } from '../../types';
import { ACTION_TAGS, ROLE_LABELS } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../lib/utils';

interface NoteInputProps {
  role: RoleType;
}

const roleColors = {
  promotion: 'bg-primary/10 text-primary border-primary/30',
  business: 'bg-warning/10 text-warning border-warning/30',
  fanOperation: 'bg-positive/10 text-positive border-positive/30',
};

export function NoteInput({ role }: NoteInputProps) {
  const { selectedTopicId, addNote, artist } = useAppStore();
  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showTags, setShowTags] = useState(false);

  const authorNames = {
    promotion: '张颖',
    business: '王总',
    fanOperation: '小李',
  };

  const handleSubmit = () => {
    if (!content.trim() || !selectedTopicId) return;

    addNote({
      topicId: selectedTopicId,
      role,
      author: authorNames[role],
      content: content.trim(),
      actionTags: selectedTags,
    });

    setContent('');
    setSelectedTags([]);
    setShowTags(false);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  if (!selectedTopicId) {
    return null;
  }

  return (
    <div className="bg-surface border border-border rounded-xl p-3">
      <div className="flex items-center gap-2 mb-2">
        <span className={cn('text-xs px-2 py-0.5 rounded-full border', roleColors[role])}>
          {ROLE_LABELS[role]} · {authorNames[role]}
        </span>
        <button
          onClick={() => setShowTags(!showTags)}
          className="ml-auto text-xs text-text-muted hover:text-text-primary flex items-center gap-1"
        >
          <Plus size={12} />
          添加动作标签
        </button>
      </div>

      {showTags && (
        <div className="flex flex-wrap gap-1.5 mb-3 p-2 bg-background rounded-lg">
          {ACTION_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={cn(
                'text-xs px-2 py-1 rounded-md transition-all',
                selectedTags.includes(tag)
                  ? 'bg-primary text-white'
                  : 'bg-surface-hover text-text-secondary hover:text-text-primary'
              )}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {selectedTags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {selectedTags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary"
            >
              {tag}
              <button
                onClick={() => toggleTag(tag)}
                className="hover:text-white"
              >
                <X size={10} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={`记录${ROLE_LABELS[role]}处置动作...`}
          className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-sm text-text-primary resize-none focus:outline-none focus:border-primary transition-colors min-h-[60px]"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
              handleSubmit();
            }
          }}
        />
        <button
          onClick={handleSubmit}
          disabled={!content.trim()}
          className={cn(
            'self-end px-3 py-2 rounded-lg transition-all flex items-center gap-1.5',
            content.trim()
              ? 'bg-primary text-white hover:bg-primary/90'
              : 'bg-surface-hover text-text-muted cursor-not-allowed'
          )}
        >
          <Send size={14} />
          <span className="text-xs">发送</span>
        </button>
      </div>

      <p className="text-[10px] text-text-muted mt-1.5">Ctrl + Enter 快速发送</p>
    </div>
  );
}
