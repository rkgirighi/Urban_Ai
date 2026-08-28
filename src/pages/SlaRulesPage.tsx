import React, { useState, useEffect } from 'react';
import { SlaRule, CivicReport } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  Clock,
  Sliders,
  Save,
  Zap,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  Shield,
} from 'lucide-react';

interface SlaRulesPageProps {
  reports: CivicReport[];
  onRefreshData: () => void;
}

export const SlaRulesPage: React.FC<SlaRulesPageProps> = ({ reports, onRefreshData }) => {
  const { authFetch, role } = useAuth();
  const [rules, setRules] = useState<SlaRule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [savingRuleId, setSavingRuleId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Demo simulator state
  const [selectedTicketId, setSelectedTicketId] = useState<string>('');
  const [simHoursOverdue, setSimHoursOverdue] = useState<number>(24);
  const [isSimulating, setIsSimulating] = useState(false);

  const fetchRules = async () => {
    setIsLoading(true);
    try {
      const res = await authFetch('/api/admin/sla-rules');
      if (res.ok) {
        const data = await res.json();
        setRules(data);
      }
    } catch (e) {
      console.error('Failed to load SLA rules:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
    if (reports.length > 0 && !selectedTicketId) {
      setSelectedTicketId(reports[0].id);
    }
  }, [reports]);

  const handleUpdateRule = async (ruleId: string, maxHours: number) => {
    setSavingRuleId(ruleId);
    try {
      const res = await authFetch(`/api/admin/sla-rules/${ruleId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ max_hours: maxHours }),
      });

      if (res.ok) {
        setSuccessMsg('SLA rule updated successfully');
        setTimeout(() => setSuccessMsg(null), 3000);
        await fetchRules();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingRuleId(null);
    }
  };

  const handleRunSimulator = async () => {
    if (!selectedTicketId) return;
    setIsSimulating(true);
    try {
      const res = await authFetch('/api/demo/simulate-sla-expiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticket_id: selectedTicketId,
          hours_overdue: simHoursOverdue,
        }),
      });

      if (res.ok) {
        const result = await res.json();
        setSuccessMsg(
          `⚡ Fast-Forward Successful: Ticket #${result.ticket?.ticket_id} escalated to Level ${result.escalation?.new_level}!`
        );
        setTimeout(() => setSuccessMsg(null), 6000);
        onRefreshData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="space-y-6 pt-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-sm">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              SLA Configuration & Simulation Engine
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Configure department resolution thresholds and simulate automated multi-tier escalation
            </p>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Rules Table (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Department SLA Threshold Parameters
              </h2>
            </div>
            <span className="text-xs text-slate-400">Enforced by Background Monitor</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Issue Classification</th>
                  <th className="py-2.5 px-3">Priority</th>
                  <th className="py-2.5 px-3">SLA Threshold (Hours)</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-semibold text-slate-800">
                      {rule.issue_type.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          rule.priority === 'CRITICAL'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : rule.priority === 'HIGH'
                            ? 'bg-orange-50 text-orange-700 border-orange-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {rule.priority}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          defaultValue={rule.max_hours}
                          min={1}
                          max={720}
                          disabled={role !== 'ADMIN'}
                          id={`input-rule-${rule.id}`}
                          className="w-20 px-2 py-1 border border-slate-300 rounded text-slate-800 font-mono text-xs focus:ring-1 focus:ring-indigo-500 disabled:bg-slate-100"
                        />
                        <span className="text-slate-400 text-[11px]">hours</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {role === 'ADMIN' ? (
                        <button
                          onClick={() => {
                            const el = document.getElementById(
                              `input-rule-${rule.id}`
                            ) as HTMLInputElement;
                            if (el) handleUpdateRule(rule.id, Number(el.value));
                          }}
                          disabled={savingRuleId === rule.id}
                          className="px-2.5 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-all disabled:opacity-50 inline-flex items-center gap-1"
                        >
                          <Save className="w-3 h-3" />
                          {savingRuleId === rule.id ? 'Saving...' : 'Update'}
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Admin Only</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Demo Simulation Tool (1 col) */}
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-xl shadow-md p-6 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center gap-2 text-amber-400 mb-2">
              <Zap className="w-5 h-5 fill-current" />
              <h3 className="text-sm font-bold tracking-tight">Hackathon SLA Simulator</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Test how UrbanPulse AI automatically detects breached deadlines and escalates across municipal tiers without waiting 48 real-world hours.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Select Target Live Ticket:</label>
              <select
                value={selectedTicketId}
                onChange={(e) => setSelectedTicketId(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:ring-2 focus:ring-amber-400"
              >
                {reports.map((r) => (
                  <option key={r.id} value={r.id}>
                    #{r.ticket_id} - {r.issue_type} ({r.department_name})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Fast-Forward Overdue Simulation:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[6, 24, 48].map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => setSimHoursOverdue(hrs)}
                    className={`py-1.5 rounded-md text-xs font-bold transition-all ${
                      simHoursOverdue === hrs
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    +{hrs}h Overdue
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={handleRunSimulator}
            disabled={isSimulating || !selectedTicketId}
            className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs shadow-lg transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4 fill-current" />
            {isSimulating ? 'Processing Escalation...' : '⚡ Trigger Instant SLA Expiration'}
          </button>
        </div>
      </div>
    </div>
  );
};
