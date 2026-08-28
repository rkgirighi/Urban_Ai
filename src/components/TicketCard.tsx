import React from 'react';
import { Calendar, CheckCircle2, Copy, FileText, QrCode, Share2, Ticket, Building, MapPin, Clock } from 'lucide-react';
import { CivicReport } from '../types';
import { StatusBadge } from './StatusBadge';
import { SlaCountdownBadge } from './SlaCountdownBadge';
import { EscalationHierarchyBadge } from './EscalationHierarchyBadge';

interface TicketCardProps {
  report: CivicReport;
  onNavigateMap?: () => void;
  onStatusChange?: (newStatus: CivicReport['status']) => void;
}

export const TicketCard: React.FC<TicketCardProps> = ({
  report,
  onNavigateMap,
  onStatusChange,
}) => {
  const {
    ticket_id,
    id,
    timestamp,
    status,
    status_history,
    routing,
    risk,
    district,
    address,
    sla_deadline,
    is_overdue,
    escalation_level = 0,
    department_name,
  } = report;

  const [copied, setCopied] = React.useState(false);

  const handleCopyTicket = () => {
    navigator.clipboard.writeText(ticket_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="rounded-2xl border-2 border-indigo-100 bg-white p-5 sm:p-6 shadow-md space-y-4">
      {/* Ticket Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20">
            <Ticket className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg font-black tracking-tight text-slate-900">
                {ticket_id}
              </span>
              <button
                type="button"
                onClick={handleCopyTicket}
                title="Copy Ticket ID"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              {copied && <span className="text-[10px] text-emerald-600 font-bold">Copied!</span>}
            </div>
            <p className="text-[11px] text-slate-500">Official Municipal Work Order Tracking Identifier</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge status={status} />
          <StatusBadge riskLevel={risk.risk_level} />
          <SlaCountdownBadge
            deadline={sla_deadline}
            isOverdue={is_overdue}
            status={status}
          />
          {escalation_level > 0 && (
            <EscalationHierarchyBadge level={escalation_level} showDetails />
          )}
        </div>
      </div>

      {/* Ticket Body Info */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
          <span className="text-[10px] text-slate-400 block font-bold uppercase">Report Date</span>
          <span className="font-semibold text-slate-800">
            {new Date(timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        </div>

        <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
          <span className="text-[10px] text-slate-400 block font-bold uppercase">District / Ward</span>
          <span className="font-semibold text-slate-800">{district}</span>
        </div>

        <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
          <span className="text-[10px] text-slate-400 block font-bold uppercase">Department</span>
          <span className="font-semibold text-slate-800 truncate block">
            {department_name || routing.department}
          </span>
        </div>

        <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
          <span className="text-[10px] text-slate-400 block font-bold uppercase">Target Resolution SLA</span>
          <span className="font-semibold text-indigo-700">
            {report.sla_hours || risk.recommended_sla_hours} Hours
          </span>
        </div>
      </div>

      {/* Status History Timeline */}
      <div className="pt-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
          Lifecycle Audit Trail
        </h4>
        <div className="space-y-3 relative before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
          {status_history.map((step, idx) => (
            <div key={idx} className="relative flex items-start gap-3 pl-7">
              <span className="absolute left-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-indigo-600 ring-4 ring-indigo-50" />
              <div className="flex-1 rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                  <span>{step.status}</span>
                  <span className="text-[10px] font-normal text-slate-400 font-mono">
                    {new Date(step.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{step.note}</p>
                <div className="mt-1 text-[10px] text-slate-400 font-medium">By: {step.updated_by}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-slate-400">
          Internal UID: <span className="font-mono">{id}</span>
        </span>

        <div className="flex items-center gap-2">
          {onNavigateMap && (
            <button
              type="button"
              onClick={onNavigateMap}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors"
            >
              View on Tamil Nadu Map
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
