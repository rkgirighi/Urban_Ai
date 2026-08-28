import React from 'react';
import {
  AlertOctagon,
  Building2,
  CheckCircle,
  Clock,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import { DashboardMetrics } from '../types';

interface StatisticsCardsProps {
  metrics: DashboardMetrics;
}

export const StatisticsCards: React.FC<StatisticsCardsProps> = ({ metrics }) => {
  const {
    total_reports,
    verified_high_confidence,
    review_required,
    low_confidence_suspicious,
    critical_risk_count,
    high_risk_count,
    department_breakdown,
  } = metrics;

  return (
    <div className="space-y-4">
      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Reports */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Incidents
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Ticket className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-black tracking-tight text-slate-900 font-mono">
              {total_reports}
            </span>
            <span className="text-xs text-slate-400 font-medium">Logged in TN</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 flex items-center gap-1.5 pt-2 border-t border-slate-100">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-bold text-slate-700">Live Telemetry</span> • In-Memory Store
          </div>
        </div>

        {/* High Confidence vs Review */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Trust Score Breakdown
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-black tracking-tight text-emerald-600 font-mono">
              {verified_high_confidence}
            </span>
            <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold uppercase text-[10px]">
              High Confidence
            </span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between pt-2 border-t border-slate-100">
            <span>{review_required} Review Required</span>
            <span className="text-rose-600 font-semibold">{low_confidence_suspicious} Suspicious</span>
          </div>
        </div>

        {/* Critical & High Risk */}
        <div className="rounded-xl border border-red-200 bg-white p-5 shadow-sm relative overflow-hidden bg-red-50/10">
          <div className="absolute top-0 left-0 w-1 h-full bg-red-600" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              High / Critical Risk
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <AlertOctagon className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-black tracking-tight text-red-600 font-mono">
              {critical_risk_count + high_risk_count}
            </span>
            <span className="text-xs text-red-700 bg-red-100 px-2 py-0.5 rounded font-bold text-[10px] uppercase">
              {critical_risk_count} Critical
            </span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 flex items-center gap-1.5 pt-2 border-t border-slate-100">
            <Clock className="h-3 w-3 text-amber-500" />
            <span>Target SLA: &lt; 24h Response</span>
          </div>
        </div>

        {/* Civic Departments */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-purple-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Agencies
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-black tracking-tight text-slate-900 font-mono">
              {Object.keys(department_breakdown).length}
            </span>
            <span className="text-xs text-slate-500 font-medium">Municipal Wings</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 truncate pt-2 border-t border-slate-100">
            Automated LLM/Rule Dispatch Active
          </div>
        </div>
      </div>

      {/* Department Workload Distribution */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Departmental Load Distribution
          </h4>
          <span className="text-[10px] text-slate-400 font-bold uppercase">Automated Routing</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Object.entries(department_breakdown).map(([dept, count]) => (
            <div key={dept} className="rounded-lg bg-slate-50 p-3 border border-slate-100">
              <div className="text-xl font-black text-slate-800 font-mono">{count}</div>
              <div className="text-[11px] font-medium text-slate-600 truncate mt-0.5" title={dept}>
                {dept}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
