import React, { useState } from 'react';
import { CivicReport } from '../types';
import { useAuth } from '../context/AuthContext';
import { SlaCountdownBadge } from '../components/SlaCountdownBadge';
import { StatusBadge } from '../components/StatusBadge';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  ArrowRight,
  ShieldCheck,
  Building,
  MapPin,
} from 'lucide-react';

interface CitizenPortalPageProps {
  reports: CivicReport[];
  onNavigateReport: () => void;
  onSelectTicket: (report: CivicReport) => void;
}

export const CitizenPortalPage: React.FC<CitizenPortalPageProps> = ({
  reports,
  onNavigateReport,
  onSelectTicket,
}) => {
  const { user } = useAuth();
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'RESOLVED'>('ALL');

  // Filter complaints associated with the citizen or public reports
  const citizenReports = reports.filter((r) => {
    if (filter === 'ACTIVE') return r.status !== 'RESOLVED';
    if (filter === 'RESOLVED') return r.status === 'RESOLVED';
    return true;
  });

  return (
    <div className="space-y-6 pt-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white p-6 rounded-2xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
              Tamil Nadu Citizen Grievance Portal
            </span>
          </div>
          <h1 className="text-xl font-bold mt-1">
            Welcome, {user?.name || 'Citizen'}
          </h1>
          <p className="text-xs text-indigo-200 mt-1 max-w-xl">
            Track your submitted civic issues, monitor official municipal SLA commitments, and view verified field progress.
          </p>
        </div>

        <button
          onClick={onNavigateReport}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold transition-all shadow-md active:scale-95 flex-shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Report New Issue
        </button>
      </div>

      {/* Quick Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-medium">Total Complaints Lodged</span>
            <div className="text-xl font-extrabold text-slate-900">{reports.length}</div>
          </div>
          <FileText className="w-8 h-8 text-indigo-500/20" />
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-medium">In Progress & Verified</span>
            <div className="text-xl font-extrabold text-amber-600">
              {reports.filter((r) => r.status === 'IN_PROGRESS' || r.status === 'VERIFIED').length}
            </div>
          </div>
          <Clock className="w-8 h-8 text-amber-500/20" />
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-medium">Resolved & Closed</span>
            <div className="text-xl font-extrabold text-emerald-600">
              {reports.filter((r) => r.status === 'RESOLVED').length}
            </div>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-500/20" />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex rounded-lg bg-slate-100 p-1 text-xs">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 font-bold rounded-md transition-all ${
              filter === 'ALL' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Reports ({reports.length})
          </button>
          <button
            onClick={() => setFilter('ACTIVE')}
            className={`px-3 py-1.5 font-bold rounded-md transition-all ${
              filter === 'ACTIVE' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Active Tickets ({reports.filter((r) => r.status !== 'RESOLVED').length})
          </button>
          <button
            onClick={() => setFilter('RESOLVED')}
            className={`px-3 py-1.5 font-bold rounded-md transition-all ${
              filter === 'RESOLVED' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Resolved ({reports.filter((r) => r.status === 'RESOLVED').length})
          </button>
        </div>
      </div>

      {/* Reports List */}
      <div className="space-y-3">
        {citizenReports.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 space-y-3">
            <FileText className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">No complaints found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You haven't lodged any complaints under this filter yet. Help your city by reporting road hazards, water leaks, or waste piles.
            </p>
            <button
              onClick={onNavigateReport}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Lodge a Civic Issue
            </button>
          </div>
        ) : (
          citizenReports.map((rep) => (
            <div
              key={rep.id}
              onClick={() => onSelectTicket(rep)}
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 flex-1 min-w-0">
                {rep.image_url ? (
                  <img
                    src={rep.image_url}
                    alt={rep.issue_type}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-lg object-cover flex-shrink-0 border border-slate-200"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 flex-shrink-0 border border-slate-200">
                    <FileText className="w-6 h-6" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-mono font-bold text-indigo-600 text-xs">
                      #{rep.ticket_id}
                    </span>
                    <StatusBadge status={rep.status} />
                    <SlaCountdownBadge
                      deadline={rep.sla_deadline}
                      isOverdue={rep.is_overdue}
                      status={rep.status}
                    />
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {rep.issue_type.replace(/_/g, ' ')}
                  </h3>

                  <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1 flex-wrap">
                    <span className="flex items-center gap-1">
                      <Building className="w-3 h-3 text-slate-400" />
                      {rep.department_name}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {rep.location_name}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                <span className="text-[11px] text-slate-400">
                  {new Date(rep.created_at).toLocaleDateString()}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 group">
                  Track Live <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
