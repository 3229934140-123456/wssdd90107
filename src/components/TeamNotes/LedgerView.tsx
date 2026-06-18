import { useAppStore } from '../../store/useAppStore';
import { NoteItem } from './NoteItem';
import { FileText, Filter, Users } from 'lucide-react';
import {
  NOTE_STATUS_LABELS,
  NOTE_STATUS_COLORS,
  ROLE_LABELS,
} from '../../types';
import type { NoteStatus, RoleType, Note } from '../../types';
import { cn } from '../../lib/utils';

export function LedgerView() {
  const {
    selectedTopicId,
    getNotesByTopic,
    ledgerStatusFilter,
    setLedgerStatusFilter,
    ledgerRoleFilter,
    setLedgerRoleFilter,
  } = useAppStore();

  if (!selectedTopicId) {
    return null;
  }

  const allNotes = getNotesByTopic(selectedTopicId);

  // 按当前角色筛选出的中间集合，用于算状态维度的数量
  const notesFilteredByRole =
    ledgerRoleFilter === 'all'
      ? allNotes
      : allNotes.filter((n) => n.role === ledgerRoleFilter);

  // 按当前状态筛选出的中间集合，用于算角色维度的数量
  const notesFilteredByStatus =
    ledgerStatusFilter === 'all'
      ? allNotes
      : allNotes.filter((n) => n.status === ledgerStatusFilter);

  // 最终联合筛选结果：同时满足角色和状态
  const filteredNotes = allNotes.filter((n) => {
    const roleMatch = ledgerRoleFilter === 'all' || n.role === ledgerRoleFilter;
    const statusMatch =
      ledgerStatusFilter === 'all' || n.status === ledgerStatusFilter;
    return roleMatch && statusMatch;
  });

  // 角色筛选：数量按状态筛选后的范围计算
  const roleCounts: Record<string, number> = {
    all: notesFilteredByStatus.length,
    promotion: notesFilteredByStatus.filter((n) => n.role === 'promotion').length,
    business: notesFilteredByStatus.filter((n) => n.role === 'business').length,
    fanOperation: notesFilteredByStatus.filter((n) => n.role === 'fanOperation').length,
  };

  // 状态筛选：数量按角色筛选后的范围计算
  const statusCounts: Record<string, number> = {
    all: notesFilteredByRole.length,
    pending: notesFilteredByRole.filter((n) => n.status === 'pending').length,
    inProgress: notesFilteredByRole.filter((n) => n.status === 'inProgress').length,
    done: notesFilteredByRole.filter((n) => n.status === 'done').length,
    reviewed: notesFilteredByRole.filter((n) => n.status === 'reviewed').length,
  };

  const roleFilters: Array<{ key: RoleType | 'all'; label: string }> = [
    { key: 'all', label: `全部角色` },
    { key: 'promotion', label: ROLE_LABELS.promotion },
    { key: 'business', label: ROLE_LABELS.business },
    { key: 'fanOperation', label: ROLE_LABELS.fanOperation },
  ];

  const statusFilters: Array<{ key: NoteStatus | 'all'; label: string }> = [
    { key: 'all', label: '全部状态' },
    { key: 'pending', label: NOTE_STATUS_LABELS.pending },
    { key: 'inProgress', label: NOTE_STATUS_LABELS.inProgress },
    { key: 'done', label: NOTE_STATUS_LABELS.done },
    { key: 'reviewed', label: NOTE_STATUS_LABELS.reviewed },
  ];

  const groupedByDate = filteredNotes.reduce((groups, note) => {
    const date = new Date(note.createdAt).toLocaleDateString('zh-CN', {
      month: 'long',
      day: 'numeric',
    });
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(note);
    return groups;
  }, {} as Record<string, Note[]>);

  const roleColors: Record<RoleType, string> = {
    promotion: 'bg-primary/15 text-primary border-primary/30',
    business: 'bg-warning/15 text-warning border-warning/30',
    fanOperation: 'bg-positive/15 text-positive border-positive/30',
  };

  return (
    <div className="space-y-3">
      {/* 双维度筛选区 */}
      <div className="space-y-2">
        {/* 角色筛选 */}
        <div className="flex items-center gap-1 p-1 bg-surface border border-border rounded-lg overflow-x-auto">
          <Users size={12} className="text-text-muted ml-1 shrink-0" />
          {roleFilters.map((f) => (
            <button
              key={f.key}
              onClick={() => setLedgerRoleFilter(f.key)}
              className={cn(
                'shrink-0 px-2 py-1 rounded text-[10px] whitespace-nowrap transition-colors border',
                ledgerRoleFilter === f.key
                  ? f.key === 'all'
                    ? 'bg-primary/15 text-primary border-primary/30'
                    : roleColors[f.key as RoleType]
                  : 'text-text-muted hover:text-text-secondary hover:bg-surface-hover border-transparent'
              )}
            >
              {f.label} ({roleCounts[f.key]})
            </button>
          ))}
        </div>

        {/* 状态筛选 */}
        <div className="flex items-center gap-1 p-1 bg-surface border border-border rounded-lg overflow-x-auto">
          <Filter size={12} className="text-text-muted ml-1 shrink-0" />
          {statusFilters.map((f) => (
            <button
              key={f.key}
              onClick={() => setLedgerStatusFilter(f.key)}
              className={cn(
                'shrink-0 px-2 py-1 rounded text-[10px] whitespace-nowrap transition-colors border',
                ledgerStatusFilter === f.key
                  ? f.key === 'all'
                    ? 'bg-primary/15 text-primary border-primary/30'
                    : NOTE_STATUS_COLORS[f.key as NoteStatus]
                  : 'text-text-muted hover:text-text-secondary hover:bg-surface-hover border-transparent'
              )}
            >
              {f.label} ({statusCounts[f.key]})
            </button>
          ))}
        </div>

        {/* 筛选结果统计 */}
        <div className="text-[10px] text-text-muted px-1">
          筛选结果：共 {filteredNotes.length} 条 · 按时间倒序
          {ledgerRoleFilter !== 'all' && (
            <> · 角色：{ROLE_LABELS[ledgerRoleFilter as RoleType]}</>
          )}
          {ledgerStatusFilter !== 'all' && (
            <> · 状态：{NOTE_STATUS_LABELS[ledgerStatusFilter as NoteStatus]}</>
          )}
        </div>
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
              {dayNotes.map((note) => (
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
            {ledgerStatusFilter === 'all' && ledgerRoleFilter === 'all'
              ? '添加批注生成处置台账'
              : '切换筛选条件查看其他记录'}
          </p>
        </div>
      )}
    </div>
  );
}
