import React from 'react';
import { LayoutDashboard, RefreshCw, Sparkles, SlidersHorizontal } from 'lucide-react';
import { CivicReport, DashboardMetrics, TicketStatus } from '../types';
import { StatisticsCards } from '../components/StatisticsCards';
import { IssueTable } from '../components/IssueTable';

interface DashboardPageProps {
  metrics: DashboardMetrics;
  reports: CivicReport[];
  onSelectReport: (report: CivicReport) => void;
  onStatusChange: (reportId: string, status: TicketStatus) => void;
  onRefresh: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  metrics,
  reports,
  onSelectReport,
  onStatusChange,
  onRefresh,
}) => {
  return (
    <div className="space-y-6 py-4 sm:py-6">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
              Admin & Municipal Command Center
            </h1>
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700 ring-1 ring-indigo-600/20">
              Control Queue
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Real-time multi-agent triage: high-confidence dispatch, desk reviews, suspicious flagging & SLA tracking.
          </p>
        </div>

        <button
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5 text-indigo-600" />
          Refresh Pipeline
        </button>
      </div>

      {/* KPI Stats */}
      <StatisticsCards metrics={metrics} />

      {/* Issues Table */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold tracking-tight text-slate-900">
            Civic Incident Management Table
          </h2>
          <span className="text-xs text-slate-500">
            Click any row to inspect full AI audit trail
          </span>
        </div>

        <IssueTable
          reports={reports}
          onSelectReport={onSelectReport}
          onStatusChange={onStatusChange}
        />
      </div>
    </div>
  );
};
