import React from 'react';
import { AuditLog } from '../types';
import {
  FileText,
  AlertTriangle,
  ArrowRightCircle,
  UserCheck,
  Building,
  CheckCircle,
  ShieldAlert,
  Clock,
} from 'lucide-react';

interface AuditTrailViewerProps {
  logs: AuditLog[];
  isLoading?: boolean;
}

export const AuditTrailViewer: React.FC<AuditTrailViewerProps> = ({ logs, isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="py-8 text-center text-xs text-slate-500">
        Loading accountability audit logs...
      </div>
    );
  }

  if (!logs || logs.length === 0) {
    return (
      <div className="py-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-slate-200">
        No audit records logged yet for this entry.
      </div>
    );
  }

  const getActionIcon = (action: AuditLog['action']) => {
    switch (action) {
      case 'REPORT_CREATED':
        return <FileText className="w-4 h-4 text-blue-600" />;
      case 'AI_ANALYSIS_COMPLETED':
        return <CheckCircle className="w-4 h-4 text-emerald-600" />;
      case 'ESCALATION_TRIGGERED':
      case 'ESCALATION_FURTHER':
        return <ShieldAlert className="w-4 h-4 text-rose-600" />;
      case 'STATUS_CHANGED':
        return <ArrowRightCircle className="w-4 h-4 text-indigo-600" />;
      case 'DEPARTMENT_ASSIGNED':
      case 'DEPARTMENT_REASSIGNED':
        return <Building className="w-4 h-4 text-amber-600" />;
      case 'VERIFICATION_PERFORMED':
      case 'ESCALATION_ACKNOWLEDGED':
        return <UserCheck className="w-4 h-4 text-teal-600" />;
      default:
        return <Clock className="w-4 h-4 text-slate-600" />;
    }
  };

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'OFFICER':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'CITIZEN':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'SYSTEM':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative pl-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
        {logs.map((log, idx) => (
          <div key={log.id || idx} className="relative mb-6 last:mb-0 group">
            {/* Timeline Dot Icon */}
            <div className="absolute -left-6 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white ring-4 ring-slate-100 border border-slate-300">
              {getActionIcon(log.action)}
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200/90 shadow-sm transition-all hover:border-slate-300">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800 tracking-tight">
                    {log.action.replace(/_/g, ' ')}
                  </span>
                  {log.user_role && (
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getRoleBadge(
                        log.user_role
                      )}`}
                    >
                      {log.user_role}
                    </span>
                  )}
                </div>
                <time className="text-[11px] text-slate-400 font-mono">
                  {new Date(log.timestamp).toLocaleString()}
                </time>
              </div>

              {log.notes && (
                <p className="text-xs text-slate-600 leading-relaxed break-words font-sans">
                  {log.notes}
                </p>
              )}

              <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>
                  Actor: <strong className="text-slate-600">{log.user_name || 'Automated System'}</strong>
                </span>
                {log.ticket_id && (
                  <span className="font-mono text-slate-500 font-medium">#{log.ticket_id}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
