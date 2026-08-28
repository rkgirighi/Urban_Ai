import React from 'react';
import { AlertCircle, CheckCircle2, FileSearch, ShieldCheck, ShieldAlert } from 'lucide-react';
import { TrustEvaluation } from '../types';
import { StatusBadge } from './StatusBadge';

interface TrustScoreCardProps {
  trust: TrustEvaluation;
}

export const TrustScoreCard: React.FC<TrustScoreCardProps> = ({ trust }) => {
  const { trust_score, status, reasons, signals } = trust;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 50) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-4 ring-blue-50/50">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">Trust & Verification Engine</h3>
            <p className="text-[11px] text-slate-500">Statistical report credibility & multi-signal verification</p>
          </div>
        </div>

        <StatusBadge trustStatus={status} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        {/* Score Radial/Block */}
        <div className={`rounded-xl border p-4 text-center ${getScoreColor(trust_score)}`}>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Trust Score
          </span>
          <div className="text-3xl font-black tracking-tight">{trust_score}<span className="text-sm font-normal text-slate-500">/100</span></div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className={`h-1.5 rounded-full ${getProgressColor(trust_score)}`}
              style={{ width: `${trust_score}%` }}
            />
          </div>
          <p className="mt-2 text-[10px] font-medium text-slate-600">
            {status === 'HIGH_CONFIDENCE'
              ? 'Verified Report • Immediate Dispatch'
              : status === 'REVIEW'
              ? 'Verification Required • Desk Triage'
              : 'Suspicious Report • Field Check Required'}
          </p>
        </div>

        {/* Multi-Signal Verification Checkpoints */}
        <div className="md:col-span-2 space-y-2">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-2 border border-slate-100">
              {signals.visual_match ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
              )}
              <span className="text-slate-700 font-medium truncate">Visual Signature Match</span>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-2 border border-slate-100">
              {signals.description_alignment_score >= 70 ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
              )}
              <span className="text-slate-700 font-medium truncate">Text-Image Consistency</span>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-2 border border-slate-100">
              {signals.location_plausibility ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
              )}
              <span className="text-slate-700 font-medium truncate">GPS Road Network Valid</span>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-2 border border-slate-100">
              {!signals.image_reuse_flag ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <ShieldAlert className="h-4 w-4 text-rose-500 shrink-0" />
              )}
              <span className="text-slate-700 font-medium truncate">Zero Stock/Reuse Hash</span>
            </div>
          </div>

          {/* Explainable Reasons */}
          <div className="rounded-lg bg-slate-50 p-3 border border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Contributing Trust Signals & Audit Notes
            </span>
            <ul className="space-y-1 text-xs text-slate-600">
              {reasons.map((r, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-indigo-500 font-bold">•</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
