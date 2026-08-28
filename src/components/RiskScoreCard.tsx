import React from 'react';
import { Activity, AlertOctagon, Flame, ShieldAlert, Clock } from 'lucide-react';
import { RiskEvaluation } from '../types';
import { StatusBadge } from './StatusBadge';

interface RiskScoreCardProps {
  risk: RiskEvaluation;
}

export const RiskScoreCard: React.FC<RiskScoreCardProps> = ({ risk }) => {
  const {
    severity_score,
    impact_score,
    risk_score,
    risk_level,
    priority,
    contributing_factors,
    recommended_sla_hours,
  } = risk;

  const getRiskBorder = (level: string) => {
    switch (level) {
      case 'CRITICAL': return 'border-rose-300 bg-rose-50/50';
      case 'HIGH': return 'border-orange-300 bg-orange-50/50';
      case 'MODERATE': return 'border-amber-300 bg-amber-50/50';
      default: return 'border-emerald-300 bg-emerald-50/50';
    }
  };

  const getRiskTextColor = (level: string) => {
    switch (level) {
      case 'CRITICAL': return 'text-rose-600';
      case 'HIGH': return 'text-orange-600';
      case 'MODERATE': return 'text-amber-600';
      default: return 'text-emerald-600';
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-4 ring-rose-50/50">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">Civic Risk & Impact Engine</h3>
            <p className="text-[11px] text-slate-500">Mathematical impact weighting: Physical Severity + Public Exposure</p>
          </div>
        </div>

        <StatusBadge riskLevel={risk_level} />
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        {/* Severity */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Physical Severity
          </span>
          <div className="text-2xl font-black text-slate-800">{severity_score}<span className="text-xs font-normal text-slate-400">/100</span></div>
          <p className="text-[10px] text-slate-500 mt-1">Structural/Defect Extent</p>
        </div>

        {/* Impact */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Public Exposure Impact
          </span>
          <div className="text-2xl font-black text-indigo-700">{impact_score}<span className="text-xs font-normal text-slate-400">/100</span></div>
          <p className="text-[10px] text-slate-500 mt-1">Schools, Transit & Crowd Proximity</p>
        </div>

        {/* Combined Risk Score */}
        <div className={`rounded-xl border p-3.5 text-center ${getRiskBorder(risk_level)}`}>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
            Normalized Risk Score
          </span>
          <div className={`text-3xl font-black tracking-tight ${getRiskTextColor(risk_level)}`}>
            {risk_score}<span className="text-xs font-normal text-slate-500">/100</span>
          </div>
          <div className="mt-1 flex items-center justify-center gap-1 text-[10px] font-bold text-slate-700">
            <Clock className="h-3 w-3 text-slate-500" />
            <span>Target SLA: {recommended_sla_hours} Hours</span>
          </div>
        </div>
      </div>

      {/* Transparent Contributing Factors List (Section 30 Explainability) */}
      <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block mb-2">
          Transparent Risk Contributing Factors
        </span>
        <div className="space-y-1.5 text-xs text-slate-700">
          {contributing_factors.map((factor, idx) => (
            <div key={idx} className="flex items-start gap-2 bg-white p-2 rounded-lg border border-slate-100 font-medium">
              <span className="text-indigo-600 font-bold">✓</span>
              <span>{factor}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
