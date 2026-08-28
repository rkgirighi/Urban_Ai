import React from 'react';
import { Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface SlaCountdownBadgeProps {
  deadline?: string;
  isOverdue?: boolean;
  status?: string;
  className?: string;
}

export const SlaCountdownBadge: React.FC<SlaCountdownBadgeProps> = ({
  deadline,
  isOverdue,
  status,
  className = '',
}) => {
  if (status === 'RESOLVED') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 ${className}`}
      >
        <CheckCircle2 className="w-3.5 h-3.5" />
        SLA Met (Resolved)
      </span>
    );
  }

  if (!deadline) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200 ${className}`}
      >
        <Clock className="w-3.5 h-3.5" />
        SLA: Standard
      </span>
    );
  }

  const now = Date.now();
  const deadlineTime = new Date(deadline).getTime();
  const diffMs = deadlineTime - now;
  const overdue = isOverdue || diffMs < 0;

  if (overdue) {
    const overdueHours = Math.max(1, Math.round(Math.abs(diffMs) / 3600000));
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 animate-pulse ${className}`}
        title={`SLA Deadline passed on ${new Date(deadline).toLocaleString()}`}
      >
        <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
        <span>SLA Breached ({overdueHours}h overdue)</span>
      </span>
    );
  }

  const remainingHours = Math.round(diffMs / 3600000);
  const remainingDays = Math.floor(remainingHours / 24);

  let colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (remainingHours < 12) {
    colorClasses = 'bg-amber-50 text-amber-700 border-amber-300';
  } else if (remainingHours < 24) {
    colorClasses = 'bg-blue-50 text-blue-700 border-blue-200';
  }

  const displayText =
    remainingDays > 1
      ? `${remainingDays} days left`
      : remainingHours > 0
      ? `${remainingHours} hrs left`
      : 'Less than 1 hr left';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${colorClasses} ${className}`}
      title={`Target Resolution Deadline: ${new Date(deadline).toLocaleString()}`}
    >
      <Clock className="w-3.5 h-3.5" />
      <span>SLA: {displayText}</span>
    </span>
  );
};
