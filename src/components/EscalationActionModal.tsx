import React, { useState } from 'react';
import { EscalationRecord } from '../types';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, AlertTriangle, CheckCircle, ArrowUpRight, X, Clock, Building } from 'lucide-react';
import { ESCALATION_HIERARCHY } from '../../server/agents/escalation_agent';

interface EscalationActionModalProps {
  escalation: EscalationRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const EscalationActionModal: React.FC<EscalationActionModalProps> = ({
  escalation,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { authFetch, role, user } = useAuth();
  const [actionNotes, setActionNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mode, setMode] = useState<'ACKNOWLEDGE' | 'ESCALATE_FURTHER'>('ACKNOWLEDGE');

  if (!isOpen || !escalation) return null;

  const currentLevel = escalation.new_level;
  const nextLevel = Math.min(3, currentLevel + 1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (mode === 'ACKNOWLEDGE') {
        const res = await authFetch(`/api/admin/escalations/${escalation.id}/acknowledge`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action_taken: actionNotes }),
        });
        if (res.ok) {
          onSuccess();
          onClose();
        }
      } else {
        const res = await authFetch(`/api/admin/escalations/${escalation.id}/escalate-further`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reason: actionNotes }),
        });
        if (res.ok) {
          onSuccess();
          onClose();
        }
      }
    } catch (err) {
      console.error('Escalation action failed:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-rose-600 text-white">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">Escalation Response Protocol</h3>
              <p className="text-xs text-slate-400">
                Ticket #{escalation.ticket_id} • Level {escalation.new_level} Escalation
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Incident Details Summary */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
            <div className="flex items-center justify-between font-medium">
              <span className="text-slate-500 flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                {escalation.department_name || escalation.department_id}
              </span>
              <span className="text-rose-600 font-bold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {escalation.time_overdue_hours ? `${escalation.time_overdue_hours}h overdue` : 'Breached SLA'}
              </span>
            </div>
            <p className="text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200/80 leading-relaxed font-mono text-[11px]">
              {escalation.reason}
            </p>
          </div>

          {/* Action Tabs */}
          <div className="flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('ACKNOWLEDGE')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                mode === 'ACKNOWLEDGE'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Acknowledge & Submit Action Plan
            </button>
            {role === 'ADMIN' && currentLevel < 3 && (
              <button
                type="button"
                onClick={() => setMode('ESCALATE_FURTHER')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                  mode === 'ESCALATE_FURTHER'
                    ? 'bg-white text-rose-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Escalate to Level {nextLevel}
              </button>
            )}
          </div>

          {/* Input field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              {mode === 'ACKNOWLEDGE'
                ? 'Official Remediation Plan & Immediate Action Notes:'
                : `Justification for Level ${nextLevel} State Authority Escalation:`}
            </label>
            <textarea
              value={actionNotes}
              onChange={(e) => setActionNotes(e.target.value)}
              placeholder={
                mode === 'ACKNOWLEDGE'
                  ? 'Describe concrete dispatch instructions, contractor assignment, or emergency crew mobilised...'
                  : 'Explain why department response was deficient and requires higher administrative intervention...'
              }
              rows={3}
              className="w-full text-xs rounded-lg border border-slate-300 p-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !actionNotes.trim()}
              className={`px-4 py-2 rounded-lg text-xs font-bold text-white shadow-sm transition-all flex items-center gap-1.5 ${
                mode === 'ACKNOWLEDGE'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              } disabled:opacity-50`}
            >
              {mode === 'ACKNOWLEDGE' ? (
                <>
                  <CheckCircle className="w-3.5 h-3.5" />
                  {isSubmitting ? 'Recording...' : 'Record Official Acknowledgement'}
                </>
              ) : (
                <>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  {isSubmitting ? 'Escalating...' : `Escalate to Level ${nextLevel}`}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
