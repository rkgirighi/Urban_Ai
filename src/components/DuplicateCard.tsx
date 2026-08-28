import React from 'react';
import { CopyCheck, Layers, Link as LinkIcon, Users } from 'lucide-react';
import { DuplicateDetectionResult } from '../types';

interface DuplicateCardProps {
  duplicate: DuplicateDetectionResult;
  onViewRelated?: (id: string) => void;
}

export const DuplicateCard: React.FC<DuplicateCardProps> = ({
  duplicate,
  onViewRelated,
}) => {
  const { is_duplicate, related_report_ids, similarity_score, notes } = duplicate;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600 ring-4 ring-purple-50/50">
            <CopyCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">Duplicate & Crowd Proximity Engine</h3>
            <p className="text-[11px] text-slate-500">Spatial proximity + semantic complaint clustering</p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
            is_duplicate
              ? 'bg-purple-100 text-purple-800 ring-1 ring-purple-300'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          {is_duplicate ? 'Supporting Duplicate Linked' : 'Unique Incident'}
        </span>
      </div>

      {is_duplicate ? (
        <div className="space-y-3">
          <div className="rounded-xl bg-purple-50/80 p-3.5 border border-purple-200/70 text-xs text-purple-950">
            <div className="font-bold flex items-center gap-1.5 text-purple-900 mb-1">
              <Users className="h-4 w-4 text-purple-600" />
              ONE UNDERLYING ISSUE + MULTIPLE SUPPORTING REPORTS
            </div>
            <p className="text-purple-800">
              Multiple citizens have reported this physical incident. Rather than duplicating work orders, the system aggregates crowd evidence to boost priority without spamming field crews.
            </p>
            {notes && <p className="mt-2 font-mono text-[11px] text-purple-700 bg-white/70 p-1.5 rounded">{notes}</p>}
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600">Spatial/Semantic Similarity Score:</span>
            <span className="font-bold font-mono text-purple-700">{Math.round(similarity_score * 100)}%</span>
          </div>

          {related_report_ids.length > 0 && (
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                Related Complaint IDs in this Cluster ({related_report_ids.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {related_report_ids.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onViewRelated && onViewRelated(id)}
                    className="inline-flex items-center gap-1 rounded-md bg-slate-100 hover:bg-purple-100 px-2.5 py-1 text-xs font-mono font-bold text-slate-800 hover:text-purple-800 transition-colors"
                  >
                    <LinkIcon className="h-3 w-3 text-slate-500" />
                    {id}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 text-xs text-slate-600 space-y-2">
          <p className="font-medium">
            ✓ No duplicate complaints found within the 150m immediate incident radius.
          </p>
          {related_report_ids.length > 0 ? (
            <p className="text-[11px] text-slate-500">
              {related_report_ids.length} other broader civic complaints exist within the 500m neighborhood buffer.
            </p>
          ) : (
            <p className="text-[11px] text-slate-400">
              Zero related reports within 500m radius.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
