import React from 'react';
import { ShieldAlert, ShieldCheck, AlertOctagon, Flame } from 'lucide-react';

interface EscalationHierarchyBadgeProps {
  level?: number;
  className?: string;
  showDetails?: boolean;
}

export const ESCALATION_LEVEL_LABELS: Record<
  number,
  { label: string; roleName: string; bg: string; text: string; border: string; icon: any }
> = {
  0: {
    label: 'Level 0',
    roleName: 'Department Field Officer',
    bg: 'bg-slate-50',
    text: 'text-slate-700',
    border: 'border-slate-200',
    icon: ShieldCheck,
  },
  1: {
    label: 'Level 1: Escalated',
    roleName: 'Department Head (Executive Engineer)',
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-300',
    icon: ShieldAlert,
  },
  2: {
    label: 'Level 2: High Authority',
    roleName: 'District Collector / Municipal Commissioner',
    bg: 'bg-orange-50',
    text: 'text-orange-800',
    border: 'border-orange-300',
    icon: AlertOctagon,
  },
  3: {
    label: 'Level 3: Apex Oversight',
    roleName: 'CM Grievance Monitoring Cell / State Authority',
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-400',
    icon: Flame,
  },
};

export const EscalationHierarchyBadge: React.FC<EscalationHierarchyBadgeProps> = ({
  level = 0,
  className = '',
  showDetails = false,
}) => {
  const info = ESCALATION_LEVEL_LABELS[level] || ESCALATION_LEVEL_LABELS[0];
  const Icon = info.icon;

  if (level === 0 && !showDetails) {
    return null; // Level 0 is normal operational status
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${info.bg} ${info.text} ${info.border} ${className}`}
    >
      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
      <span>{info.label}</span>
      {showDetails && (
        <span className="text-[10px] font-normal opacity-80 border-l border-current pl-1.5 ml-0.5">
          {info.roleName}
        </span>
      )}
    </div>
  );
};
