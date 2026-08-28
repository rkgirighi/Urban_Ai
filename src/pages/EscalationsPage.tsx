import React, { useState, useEffect } from 'react';
import { EscalationRecord, CivicReport } from '../types';
import { useAuth } from '../context/AuthContext';
import { EscalationHierarchyBadge } from '../components/EscalationHierarchyBadge';
import { EscalationActionModal } from '../components/EscalationActionModal';
import {
  ShieldAlert,
  AlertTriangle,
  Clock,
  Building,
  CheckCircle2,
  Filter,
  Zap,
  ArrowRight,
  RefreshCw,
  Flame,
  UserCheck,
} from 'lucide-react';

interface EscalationsPageProps {
  onSelectTicket: (ticketId: string) => void;
  onRefreshData?: () => void;
}

export const EscalationsPage: React.FC<EscalationsPageProps> = ({
  onSelectTicket,
  onRefreshData,
}) => {
  const { authFetch, role, user } = useAuth();
  const [escalations, setEscalations] = useState<EscalationRecord[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [selectedEscalation, setSelectedEscalation] = useState<EscalationRecord | null>(null);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [filterLevel, setFilterLevel] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationToast, setSimulationToast] = useState<string | null>(null);

  const fetchEscalations = async () => {
    setIsLoading(true);
    try {
      const [escRes, statsRes] = await Promise.all([
        authFetch('/api/admin/escalations'),
        authFetch('/api/admin/escalations/stats'),
      ]);

      if (escRes.ok) {
        const data = await escRes.json();
        setEscalations(data);
      }

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
    } catch (err) {
      console.error('Failed to load escalations:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEscalations();
  }, []);

  // Demo Tool: Simulate SLA Expiry
  const handleSimulateSlaExpiry = async () => {
    setIsSimulating(true);
    try {
      const res = await authFetch('/api/demo/simulate-sla-expiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      if (res.ok) {
        const data = await res.json();
        setSimulationToast(
          `⚡ Simulated SLA Expiry on ${data.ticket?.ticket_id || 'Ticket'}. Auto-escalated to Level ${
            data.escalation?.new_level || 1
          }!`
        );
        setTimeout(() => setSimulationToast(null), 5000);
        await fetchEscalations();
        if (onRefreshData) onRefreshData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSimulating(false);
    }
  };

  // Filtered escalations
  const filtered = escalations.filter((esc) => {
    if (filterLevel !== 'ALL' && esc.new_level !== Number(filterLevel)) return false;
    if (filterStatus !== 'ALL' && esc.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="space-y-6 pt-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-600 text-white shadow-sm">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                AI Escalation & Accountability Engine
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Automated 4-Tier Municipal Hierarchy Monitor & Response Tracking
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Hackathon Demo Fast Forward Tool */}
          <button
            onClick={handleSimulateSlaExpiry}
            disabled={isSimulating}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all shadow-sm active:scale-95 disabled:opacity-50"
            title="Fast forward ticket SLA to simulate expiration and test automated escalation"
          >
            <Zap className="w-4 h-4 fill-current" />
            {isSimulating ? 'Simulating...' : '⚡ Test SLA Expiry (Demo)'}
          </button>

          <button
            onClick={fetchEscalations}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Simulation Feedback Banner */}
      {simulationToast && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-600 fill-current" />
            <span>{simulationToast}</span>
          </div>
          <button
            onClick={() => setSimulationToast(null)}
            className="text-amber-700 hover:text-amber-950 font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Total Active Escalations</span>
            <ShieldAlert className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {stats?.total_escalated ?? escalations.length}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Across Tamil Nadu municipal wards
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Pending Acknowledgement</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-amber-600">
            {stats?.pending_acknowledgement ??
              escalations.filter((e) => e.status === 'TRIGGERED').length}
          </div>
          <span className="text-[11px] text-amber-600/80 mt-1 block">Action plan required</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Level 2 & 3 (Collector/State)</span>
            <Flame className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-extrabold text-rose-600">
            {(stats?.level_breakdown?.[2] || 0) + (stats?.level_breakdown?.[3] || 0)}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            High municipal authority oversight
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Acknowledged / In Action</span>
            <UserCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600">
            {escalations.filter((e) => e.status === 'ACKNOWLEDGED').length}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Official mitigation logged
          </span>
        </div>
      </div>

      {/* 4-Tier Hierarchy Visualizer */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Tamil Nadu Municipal Accountability Framework (Level 0 – 3)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-1">
          <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <strong className="text-xs font-bold text-slate-800">Level 0: Field Officer</strong>
                <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono">
                  Primary
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Junior Engineer / Sanitary Inspector. Standard SLA window for inspection & repair.
              </p>
            </div>
            <span className="text-[10px] font-semibold text-slate-400 mt-3">Initial Assignment</span>
          </div>

          <div className="p-3.5 rounded-lg border border-amber-200 bg-amber-50/50 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <strong className="text-xs font-bold text-amber-900">Level 1: Dept Head</strong>
                <span className="text-[10px] bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded font-mono">
                  SLA +0h
                </span>
              </div>
              <p className="text-[11px] text-amber-800">
                Executive Engineer / Zonal Superintendent. Triggered when ticket exceeds SLA without action.
              </p>
            </div>
            <span className="text-[10px] font-semibold text-amber-700 mt-3">
              {stats?.level_breakdown?.[1] || 0} active tickets
            </span>
          </div>

          <div className="p-3.5 rounded-lg border border-orange-200 bg-orange-50/50 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <strong className="text-xs font-bold text-orange-900">Level 2: District Apex</strong>
                <span className="text-[10px] bg-orange-200 text-orange-900 px-1.5 py-0.5 rounded font-mono">
                  SLA +24h
                </span>
              </div>
              <p className="text-[11px] text-orange-800">
                District Collector / Municipal Commissioner. Enforces inter-departmental accountability.
              </p>
            </div>
            <span className="text-[10px] font-semibold text-orange-700 mt-3">
              {stats?.level_breakdown?.[2] || 0} active tickets
            </span>
          </div>

          <div className="p-3.5 rounded-lg border border-rose-200 bg-rose-50/50 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <strong className="text-xs font-bold text-rose-900">Level 3: State Cell</strong>
                <span className="text-[10px] bg-rose-200 text-rose-900 px-1.5 py-0.5 rounded font-mono">
                  SLA +48h
                </span>
              </div>
              <p className="text-[11px] text-rose-800">
                CM Grievance Cell & State Secretariat. Highest tier grievance monitoring and disciplinary audit.
              </p>
            </div>
            <span className="text-[10px] font-semibold text-rose-700 mt-3">
              {stats?.level_breakdown?.[3] || 0} active tickets
            </span>
          </div>
        </div>
      </div>

      {/* Escalation Filter Bar & Records Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <h3 className="text-sm font-bold text-slate-900">Escalation Incident Log</h3>
            <span className="text-xs text-slate-500 font-medium">
              ({filtered.length} entries shown)
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs">
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium focus:ring-1 focus:ring-indigo-500"
            >
              <option value="ALL">All Escalation Levels</option>
              <option value="1">Level 1 (Department Head)</option>
              <option value="2">Level 2 (District Collector)</option>
              <option value="3">Level 3 (State Monitoring)</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium focus:ring-1 focus:ring-indigo-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="TRIGGERED">Triggered (Action Required)</option>
              <option value="ACKNOWLEDGED">Acknowledged</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-100/75 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Ticket & Incident</th>
                <th className="py-3 px-4">Current Escalation</th>
                <th className="py-3 px-4">Responsible Department</th>
                <th className="py-3 px-4">Overdue Duration</th>
                <th className="py-3 px-4">Status & Action</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No escalation records matching current filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((esc) => (
                  <tr key={esc.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onSelectTicket(esc.ticket_id)}
                          className="font-mono font-bold text-indigo-600 hover:underline"
                        >
                          #{esc.ticket_id}
                        </button>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                          {esc.issue_type?.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-1 max-w-sm">
                        {esc.reason}
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      <EscalationHierarchyBadge level={esc.new_level} showDetails />
                    </td>

                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5 text-slate-400" />
                        <span>{esc.department_name || esc.department_id}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {esc.time_overdue_hours ? (
                        <span className="font-bold text-rose-600 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {esc.time_overdue_hours}h overdue
                        </span>
                      ) : (
                        <span className="text-slate-400">Under Review</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {esc.status === 'TRIGGERED' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <AlertTriangle className="w-3 h-3" /> Action Required
                        </span>
                      ) : esc.status === 'ACKNOWLEDGED' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> Acknowledged
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                          {esc.status}
                        </span>
                      )}
                      {esc.acknowledged_by && (
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          By: {esc.acknowledged_by}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {(role === 'OFFICER' || role === 'ADMIN') && (
                          <button
                            onClick={() => {
                              setSelectedEscalation(esc);
                              setIsActionModalOpen(true);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs transition-all"
                          >
                            Respond
                          </button>
                        )}
                        <button
                          onClick={() => onSelectTicket(esc.ticket_id)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all flex items-center gap-1"
                        >
                          View <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Escalation Action Modal */}
      <EscalationActionModal
        escalation={selectedEscalation}
        isOpen={isActionModalOpen}
        onClose={() => {
          setIsActionModalOpen(false);
          setSelectedEscalation(null);
        }}
        onSuccess={() => {
          fetchEscalations();
          if (onRefreshData) onRefreshData();
        }}
      />
    </div>
  );
};
