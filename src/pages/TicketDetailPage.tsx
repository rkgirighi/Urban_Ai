import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Edit3,
  MapPin,
  Send,
  Sparkles,
  Ticket,
  Building,
  ShieldAlert,
  ArrowRightCircle,
  FileCheck,
  History,
} from 'lucide-react';
import { CivicReport, TicketStatus, AuditLog } from '../types';
import { TicketCard } from '../components/TicketCard';
import { AIAnalysisCard } from '../components/AIAnalysisCard';
import { RiskScoreCard } from '../components/RiskScoreCard';
import { OfficialNotesSection } from '../components/OfficialNotesSection';
import { AuditTrailViewer } from '../components/AuditTrailViewer';
import { EscalationHierarchyBadge } from '../components/EscalationHierarchyBadge';
import { useAuth } from '../context/AuthContext';

interface TicketDetailPageProps {
  report: CivicReport;
  onNavigate: (path: string) => void;
  onStatusChange: (reportId: string, status: TicketStatus, note?: string) => Promise<void>;
}

export const TicketDetailPage: React.FC<TicketDetailPageProps> = ({
  report,
  onNavigate,
  onStatusChange,
}) => {
  const { authFetch, role, user } = useAuth();
  const [selectedStatus, setSelectedStatus] = useState<TicketStatus>(report.status);
  const [note, setNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Department reassignment
  const [showReassign, setShowReassign] = useState(false);
  const [targetDept, setTargetDept] = useState('CHENNAI_ROADS');
  const [reassignReason, setReassignReason] = useState('');
  const [isReassigning, setIsReassigning] = useState(false);

  // Ticket-specific audit logs
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loadingAudit, setLoadingAudit] = useState(true);

  // Active ticket notes state
  const [notesList, setNotesList] = useState(report.official_notes || []);

  const fetchTicketAuditLogs = async () => {
    try {
      setLoadingAudit(true);
      const res = await authFetch(`/api/admin/audit-logs?ticket_id=${report.ticket_id}`);
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data);
      }
    } catch (err) {
      console.warn('Could not fetch audit trail:', err);
    } finally {
      setLoadingAudit(false);
    }
  };

  useEffect(() => {
    fetchTicketAuditLogs();
  }, [report.ticket_id]);

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      await onStatusChange(report.id, selectedStatus, note.trim() || undefined);
      setNote('');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2500);
      await fetchTicketAuditLogs();
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddOfficialNote = async (noteText: string, isInternal: boolean) => {
    const res = await authFetch(`/api/tickets/${report.id}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ note: noteText, is_internal: isInternal }),
    });

    if (res.ok) {
      const updated = await res.json();
      setNotesList(updated.official_notes || []);
      await fetchTicketAuditLogs();
    }
  };

  const handleReassignDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reassignReason.trim()) return;

    setIsReassigning(true);
    try {
      const res = await authFetch(`/api/tickets/${report.id}/reassign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          department_id: targetDept,
          reason: reassignReason,
        }),
      });

      if (res.ok) {
        setShowSuccess(true);
        setShowReassign(false);
        setReassignReason('');
        await fetchTicketAuditLogs();
        setTimeout(() => setShowSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Reassignment failed:', err);
    } finally {
      setIsReassigning(false);
    }
  };

  const canManageTicket = role === 'OFFICER' || role === 'ADMIN';

  return (
    <div className="max-w-4xl mx-auto py-6 sm:py-8 space-y-6">
      {/* Top Navigation Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate(role === 'CITIZEN' ? '/citizen-portal' : '/tickets')}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs"
            title="Back to Tickets"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                Civic Work Order Details
              </h1>
              <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                #{report.ticket_id}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Department SLA status & multi-tier accountability log
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {report.escalation_level && report.escalation_level > 0 ? (
            <EscalationHierarchyBadge level={report.escalation_level} showDetails />
          ) : null}
          <button
            onClick={() => onNavigate('/map')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-500 transition-colors"
          >
            <MapPin className="h-4 w-4" />
            View on Map
          </button>
        </div>
      </div>

      {/* Main Ticket Card */}
      <TicketCard report={report} onNavigateMap={() => onNavigate('/map')} />

      {/* Officer / Admin Control Center Form */}
      {canManageTicket && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Edit3 className="h-4 w-4 text-indigo-600" />
              <h3 className="font-extrabold text-sm text-slate-900">
                Officer Field Actions & Status Dispatch
              </h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
              Authorized: {user?.role} ({user?.name})
            </span>
          </div>

          <form onSubmit={handleUpdateStatus} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold uppercase text-slate-600 block mb-1">
                  Lifecycle State
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as TicketStatus)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-hidden"
                >
                  <option value="SUBMITTED">SUBMITTED (Initial intake)</option>
                  <option value="UNDER_REVIEW">UNDER_REVIEW (Desk verification)</option>
                  <option value="ASSIGNED">ASSIGNED (Dispatched to field team)</option>
                  <option value="IN_PROGRESS">IN_PROGRESS (Repairs under way)</option>
                  <option value="RESOLVED">RESOLVED (Defect rectified)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-slate-600 block mb-1">
                  Lifecycle Audit Remark
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Field inspection completed, contractor mobilised..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowReassign(!showReassign)}
                  className="text-xs text-indigo-600 font-bold hover:underline flex items-center gap-1"
                >
                  <Building className="w-3.5 h-3.5" />
                  {showReassign ? 'Cancel Reassignment' : 'Reassign Department'}
                </button>
              </div>

              <div className="flex items-center gap-3">
                {showSuccess && (
                  <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" /> Action recorded!
                  </span>
                )}
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {isUpdating ? 'Recording...' : 'Update Status'}
                </button>
              </div>
            </div>
          </form>

          {/* Department Reassignment Sub-Panel */}
          {showReassign && (
            <form
              onSubmit={handleReassignDepartment}
              className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 animate-in fade-in"
            >
              <h4 className="text-xs font-bold text-slate-800">
                Inter-Departmental Reassignment Request
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Select Target Department
                  </label>
                  <select
                    value={targetDept}
                    onChange={(e) => setTargetDept(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="CHENNAI_ROADS">Greater Chennai Corporation - Roads & Bridges</option>
                    <option value="CHENNAI_SWM">Solid Waste Management (SWM)</option>
                    <option value="CMWSSB_WATER">Chennai Metro Water & Sewerage Board (CMWSSB)</option>
                    <option value="TANGEDCO_POWER">TANGEDCO - Electrical & Lighting</option>
                    <option value="CHENNAI_TRAFFIC">Traffic Police & Road Safety</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Reassignment Justification
                  </label>
                  <input
                    type="text"
                    value={reassignReason}
                    onChange={(e) => setReassignReason(e.target.value)}
                    placeholder="e.g. Water main burst causing subgrade collapse..."
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isReassigning || !reassignReason.trim()}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isReassigning ? 'Reassigning...' : 'Confirm Department Transfer'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Official Notes & Field Logs */}
      <OfficialNotesSection
        ticketId={report.id}
        notes={notesList}
        onAddNote={handleAddOfficialNote}
      />

      {/* AI Risk & Classification Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AIAnalysisCard report={report} />
        <RiskScoreCard risk={report.risk} />
      </div>

      {/* Immutable Ticket Audit Trail */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <History className="w-4 h-4 text-indigo-600" />
          <h3 className="font-extrabold text-sm text-slate-900">
            Immutable Work Order Audit History
          </h3>
        </div>
        <AuditTrailViewer logs={auditLogs} isLoading={loadingAudit} />
      </div>
    </div>
  );
};
