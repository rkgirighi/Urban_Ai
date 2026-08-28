import React, { useState } from 'react';
import {
  Clock,
  Filter,
  Layers,
  MapPin,
  PlusCircle,
  Search,
  Ticket,
} from 'lucide-react';
import { CivicReport, TicketStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';

interface TicketsPageProps {
  reports: CivicReport[];
  onSelectTicket: (report: CivicReport) => void;
  onNavigateReport: () => void;
}

export const TicketsPage: React.FC<TicketsPageProps> = ({
  reports,
  onSelectTicket,
  onNavigateReport,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');

  const departments = Array.from(new Set(reports.map((r) => r.routing.department))).filter(Boolean);

  const filtered = reports.filter((r) => {
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    if (departmentFilter !== 'ALL' && r.routing.department !== departmentFilter) return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        r.ticket_id.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q) ||
        r.routing.department.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 py-4 sm:py-6">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
              Civic Work Orders & Tickets
            </h1>
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700 ring-1 ring-indigo-600/20">
              Municipal Queue
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Track lifecycle progress, department assignments, and SLA audit trails for Tamil Nadu civic complaints.
          </p>
        </div>

        <button
          onClick={onNavigateReport}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-500 transition-colors"
        >
          <PlusCircle className="h-4 w-4" />
          Create New Ticket
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[240px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search Ticket ID (e.g. UP-849102), keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-hidden"
          >
            <option value="ALL">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-hidden"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs font-bold text-slate-600">
          {filtered.length} {filtered.length === 1 ? 'Ticket' : 'Tickets'} Found
        </span>
      </div>

      {/* Ticket Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((report) => (
          <div
            key={report.id}
            onClick={() => onSelectTicket(report)}
            className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-black text-indigo-700 group-hover:text-indigo-600">
                  {report.ticket_id}
                </span>
                <StatusBadge riskLevel={report.risk.risk_level} size="sm" />
              </div>
              <StatusBadge status={report.status} size="sm" />
            </div>

            <div className="flex items-start gap-3">
              <img
                src={report.image_url}
                alt="Defect"
                className="h-16 w-16 rounded-xl object-cover border border-slate-200 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-900 truncate">
                  {report.vision.issue_type.replace(/_/g, ' ')}
                </div>
                <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">
                  {report.description}
                </p>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-1">
                  <MapPin className="h-3 w-3 text-rose-500" />
                  <span>{report.district}</span>
                  <span>•</span>
                  <span>Trust: {report.trust.trust_score}%</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold text-slate-700 truncate max-w-[200px]">
                {report.routing.department}
              </span>
              <div className="flex items-center gap-1 text-[11px] font-mono text-indigo-600">
                <Clock className="h-3 w-3" />
                <span>SLA: {report.risk.recommended_sla_hours}h</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
