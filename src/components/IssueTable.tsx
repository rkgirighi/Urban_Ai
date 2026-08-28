import React, { useState } from 'react';
import {
  ChevronRight,
  ExternalLink,
  Eye,
  Filter,
  MapPin,
  Search,
  SlidersHorizontal,
  Ticket,
} from 'lucide-react';
import { CivicReport, TicketStatus } from '../types';
import { StatusBadge } from './StatusBadge';

interface IssueTableProps {
  reports: CivicReport[];
  onSelectReport: (report: CivicReport) => void;
  onStatusChange?: (reportId: string, newStatus: TicketStatus) => void;
}

export const IssueTable: React.FC<IssueTableProps> = ({
  reports,
  onSelectReport,
  onStatusChange,
}) => {
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [riskFilter, setRiskFilter] = useState('ALL');

  const districts = Array.from(new Set(reports.map((r) => r.district))).filter(Boolean);

  const filtered = reports.filter((r) => {
    if (districtFilter !== 'ALL' && r.district !== districtFilter) return false;
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    if (riskFilter !== 'ALL' && r.risk.risk_level !== riskFilter) return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        r.ticket_id.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.vision.issue_type.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q) ||
        r.routing.department.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Table Filter Header */}
      <div className="border-b border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search */}
          <div className="relative min-w-[220px]">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search ticket, defect, district..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* District */}
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">All Districts ({districts.length})</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>

          {/* Risk */}
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">All Risk Levels</option>
            <option value="CRITICAL">Critical (76–100)</option>
            <option value="HIGH">High (51–75)</option>
            <option value="MODERATE">Moderate (26–50)</option>
            <option value="LOW">Low (0–25)</option>
          </select>
        </div>

        <span className="text-xs font-bold text-slate-500 font-mono">
          Showing {filtered.length} of {reports.length}
        </span>
      </div>

      {/* Table view */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Ticket & Visual</th>
              <th className="py-3 px-4">Problem & Context</th>
              <th className="py-3 px-4">Trust Score</th>
              <th className="py-3 px-4">Risk Evaluation</th>
              <th className="py-3 px-4">Assigned Department</th>
              <th className="py-3 px-4">Status & Transition</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400">
                  No civic complaints found matching your filters.
                </td>
              </tr>
            ) : (
              filtered.map((report) => (
                <tr
                  key={report.id}
                  className="hover:bg-indigo-50/40 transition-colors group cursor-pointer"
                  onClick={() => onSelectReport(report)}
                >
                  {/* Ticket & Visual */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={report.image_url}
                        alt="Issue"
                        className="h-10 w-10 rounded-md object-cover border border-slate-200 shadow-2xs shrink-0"
                      />
                      <div>
                        <span className="font-mono font-bold text-indigo-700 block">
                          {report.ticket_id}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(report.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Problem & Context */}
                  <td className="py-3 px-4 max-w-xs">
                    <div className="font-bold text-slate-800">
                      {report.vision.issue_type.replace(/_/g, ' ')}
                    </div>
                    <p className="text-slate-500 line-clamp-1 text-[11px] mt-0.5">
                      {report.description}
                    </p>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1">
                      <MapPin className="h-3 w-3 text-rose-500 shrink-0" />
                      <span>{report.district}</span>
                      {report.duplicate.is_duplicate && (
                        <span className="ml-1 rounded bg-purple-100 px-1 font-bold text-purple-700">
                          Duplicate Linked
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Trust Score */}
                  <td className="py-3 px-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 font-mono font-bold text-slate-800">
                        <span>{report.trust.trust_score}%</span>
                      </div>
                      <StatusBadge trustStatus={report.trust.status} size="sm" />
                    </div>
                  </td>

                  {/* Risk Score */}
                  <td className="py-3 px-4">
                    <div className="space-y-1">
                      <div className="font-mono font-bold text-slate-800">
                        Score: {report.risk.risk_score}
                      </div>
                      <StatusBadge riskLevel={report.risk.risk_level} size="sm" />
                    </div>
                  </td>

                  {/* Department */}
                  <td className="py-3 px-4 max-w-[160px]">
                    <span className="font-semibold text-slate-700 block truncate">
                      {report.routing.department}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {report.routing.department_id}
                    </span>
                  </td>

                  {/* Status & Transition */}
                  <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                    {onStatusChange ? (
                      <select
                        value={report.status}
                        onChange={(e) =>
                          onStatusChange(report.id, e.target.value as TicketStatus)
                        }
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
                      >
                        <option value="SUBMITTED">Submitted</option>
                        <option value="UNDER_REVIEW">Under Review</option>
                        <option value="ASSIGNED">Assigned</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved</option>
                      </select>
                    ) : (
                      <StatusBadge status={report.status} size="sm" />
                    )}
                  </td>

                  {/* Action */}
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectReport(report);
                      }}
                      className="rounded-md bg-slate-100 p-1.5 text-slate-600 hover:bg-indigo-600 hover:text-white transition-colors"
                      title="Inspect Report"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
