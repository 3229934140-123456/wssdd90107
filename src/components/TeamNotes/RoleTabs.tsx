import { Megaphone, Briefcase, Users, ScrollText } from 'lucide-react';
import type { RoleType } from '../../types';
import { ROLE_LABELS } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../lib/utils';

interface RoleTabsProps {
  activeRole: RoleType;
  onRoleChange: (role: RoleType) => void;
}

const roleIcons = {
  promotion: Megaphone,
  business: Briefcase,
  fanOperation: Users,
};

const roleColors = {
  promotion: 'text-primary border-primary bg-primary/10',
  business: 'text-warning border-warning bg-warning/10',
  fanOperation: 'text-positive border-positive bg-positive/10',
};

export function RoleTabs({ activeRole, onRoleChange }: RoleTabsProps) {
  const { showLedger, toggleLedger, selectedTopicId, getNotesByTopic } = useAppStore();
  
  const notes = selectedTopicId ? getNotesByTopic(selectedTopicId) : [];
  const totalNotes = notes.length;

  const roles: RoleType[] = ['promotion', 'business', 'fanOperation'];

  return (
    <div className="flex items-center gap-1 p-1 bg-surface border border-border rounded-lg">
      {roles.map((role) => {
        const Icon = roleIcons[role];
        const isActive = activeRole === role && !showLedger;
        const roleNoteCount = notes.filter((n) => n.role === role).length;

        return (
          <button
            key={role}
            onClick={() => {
              onRoleChange(role);
              if (showLedger) toggleLedger();
            }}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium transition-all',
              isActive
                ? roleColors[role]
                : 'text-text-muted hover:text-text-secondary hover:bg-surface-hover'
            )}
          >
            <Icon size={14} />
            <span>{ROLE_LABELS[role]}</span>
            <span
              className={cn(
                'px-1.5 py-0.5 text-[10px] rounded-full',
                isActive ? 'bg-white/20' : 'bg-surface-hover'
              )}
            >
              {roleNoteCount}
            </span>
          </button>
        );
      })}

      <div className="w-px h-5 bg-border mx-1"></div>

      <button
        onClick={toggleLedger}
        className={cn(
          'flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium transition-all',
          showLedger
            ? 'text-text-primary border border-border bg-background'
            : 'text-text-muted hover:text-text-secondary hover:bg-surface-hover'
        )}
      >
        <ScrollText size={14} />
        <span>台账</span>
        <span
          className={cn(
            'px-1.5 py-0.5 text-[10px] rounded-full',
            showLedger ? 'bg-primary/20 text-primary' : 'bg-surface-hover'
          )}
        >
          {totalNotes}
        </span>
      </button>
    </div>
  );
}
