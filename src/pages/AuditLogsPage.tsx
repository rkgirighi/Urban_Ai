import React, { useState, useEffect } from 'react';
import { AuditLog } from '../types';
import { useAuth } from '../context/AuthContext';
import { AuditTrailViewer } from '../components/AuditTrailViewer';
import { ShieldCheck, Filter, Search, RefreshCw, FileText, Download } from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const { authFetch } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('ALL');

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const res = await authFetch('/api/admin/audit-logs');
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (e) {
      console.error('Failed to load audit logs:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    if (actionFilter !== 'ALL' && log.action !== actionFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        log.action.toLowerCase().includes(q) ||
        log.notes?.toLowerCase().includes(q) ||
        log.user_name?.toLowerCase().includes(q) ||
        log.ticket_id?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const exportLogsAsJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `urbanpulse-audit-trail-${new Date().toISOString()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 pt-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-purple-600 text-white shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Municipal Accountability Audit Trail
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Cryptographically timestamped immutable event logs for every dispatch, inspection, and escalation
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportLogsAsJson}
            className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            onClick={fetchLogs}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ticket ID, official name, action, or remarks..."
            className="w-full pl-9 pr-4 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="text-xs py-1.5 px-3 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium focus:ring-1 focus:ring-indigo-500"
          >
            <option value="ALL">All Recorded Actions</option>
            <option value="REPORT_CREATED">Report Created</option>
            <option value="AI_ANALYSIS_COMPLETED">AI Analysis Completed</option>
            <option value="ESCALATION_TRIGGERED">Escalation Triggered</option>
            <option value="ESCALATION_ACKNOWLEDGED">Escalation Acknowledged</option>
            <option value="STATUS_CHANGED">Status Changed</option>
            <option value="DEPARTMENT_REASSIGNED">Department Reassigned</option>
          </select>
        </div>
      </div>

      {/* Audit Logs Content */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <AuditTrailViewer logs={filteredLogs} isLoading={isLoading} />
      </div>
    </div>
  );
};
