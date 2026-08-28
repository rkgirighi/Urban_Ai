import React from 'react';
import { Building2, CheckCircle, Clock, Send, UserCheck } from 'lucide-react';
import { DepartmentRouting } from '../types';

interface DepartmentCardProps {
  routing: DepartmentRouting;
  priority?: string;
}

export const DepartmentCard: React.FC<DepartmentCardProps> = ({ routing, priority = 'CRITICAL' }) => {
  const { department, department_id, sub_division, assigned_officer, reason } = routing;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-4 ring-indigo-50/50">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">Automated Department Routing</h3>
            <p className="text-[11px] text-slate-500">Autonomous civic department classification & dispatch</p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-mono font-bold text-indigo-700 ring-1 ring-indigo-600/20">
          {department_id}
        </span>
      </div>

      <div className="space-y-3">
        <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Assigned Government Agency
          </div>
          <div className="text-base font-extrabold text-slate-900">{department}</div>
          {sub_division && (
            <div className="text-xs text-slate-600 mt-0.5">{sub_division}</div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-100">
            <UserCheck className="h-4 w-4 text-indigo-600 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400">Jurisdictional Officer</div>
              <div className="font-semibold text-slate-800">{assigned_officer || 'Duty Field Engineer'}</div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-100">
            <Send className="h-4 w-4 text-emerald-600 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400">Dispatch Status</div>
              <div className="font-semibold text-slate-800">Auto-Assigned to Control Queue</div>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-slate-50 p-3 border border-slate-100 text-xs text-slate-600">
          <span className="font-bold text-slate-700">Routing Justification: </span>
          <span>{reason}</span>
        </div>
      </div>
    </div>
  );
};
