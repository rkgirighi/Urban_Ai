import React, { useState, useEffect } from 'react';
import { Bot, CheckCircle2, CircleDashed, Cpu, MapPin, ShieldAlert, Sparkles } from 'lucide-react';

interface LoadingAnalysisProps {
  description: string;
}

const STAGES = [
  { id: 1, label: 'Running Computer Vision Detection', desc: 'Detecting object classes, asphalt defect signatures & bounding boxes' },
  { id: 2, label: '500-Meter Context Intelligence', desc: 'Querying nearby schools, hospitals, transit bus stops & arterial roads' },
  { id: 3, label: 'Multi-Signal Trust & Verification Agent', desc: 'Cross-verifying image confidence, text consistency & GPS plausibility' },
  { id: 4, label: 'Semantic & Proximity Duplicate Detection', desc: 'Scanning existing Tamil Nadu report clusters for crowd corroboration' },
  { id: 5, label: 'Computing Severity & Public Exposure Risk', desc: 'Generating explainable risk formula and SLA priority rating' },
  { id: 6, label: 'Automated Department Routing & Ticket Creation', desc: 'Assigning to jurisdictional civic wing with unique tracking ID' },
];

export const LoadingAnalysis: React.FC<LoadingAnalysisProps> = ({ description }) => {
  const [currentStageIndex, setCurrentStageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStageIndex((prev) => {
        if (prev < STAGES.length - 1) return prev + 1;
        return prev;
      });
    }, 650);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xl text-center">
      <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-600 text-white shadow-xl shadow-indigo-600/30">
        <Cpu className="h-10 w-10 animate-pulse" />
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500"></span>
        </span>
      </div>

      <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
        UrbanPulse AI Engine Analyzing Report
      </h2>
      <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto line-clamp-2 italic">
        "{description}"
      </p>

      {/* Progress Bar */}
      <div className="mt-6 w-full bg-slate-100 rounded-full h-2 overflow-hidden">
        <div
          className="bg-gradient-to-r from-indigo-600 via-blue-500 to-emerald-500 h-2 transition-all duration-500 rounded-full"
          style={{ width: `${((currentStageIndex + 1) / STAGES.length) * 100}%` }}
        />
      </div>

      {/* Steps List */}
      <div className="mt-8 space-y-3 text-left">
        {STAGES.map((stage, idx) => {
          const isDone = idx < currentStageIndex;
          const isCurrent = idx === currentStageIndex;

          return (
            <div
              key={stage.id}
              className={`flex items-start gap-3.5 rounded-xl p-3 transition-all ${
                isCurrent
                  ? 'bg-indigo-50/80 border border-indigo-200 shadow-2xs'
                  : isDone
                  ? 'bg-slate-50/60 border border-slate-100'
                  : 'opacity-40 border border-transparent'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {isDone ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : isCurrent ? (
                  <CircleDashed className="h-5 w-5 text-indigo-600 animate-spin" />
                ) : (
                  <div className="h-5 w-5 rounded-full border-2 border-slate-300 flex items-center justify-center text-[10px] text-slate-400 font-bold">
                    {stage.id}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div
                  className={`text-xs font-bold ${
                    isCurrent ? 'text-indigo-950' : isDone ? 'text-slate-800' : 'text-slate-400'
                  }`}
                >
                  {stage.label}
                </div>
                <div className="text-[11px] text-slate-500 truncate">{stage.desc}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
