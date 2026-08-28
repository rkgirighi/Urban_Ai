import React from 'react';
import { Eye, ShieldAlert, Sparkles, Scan } from 'lucide-react';
import { CivicReport } from '../types';

interface AIAnalysisCardProps {
  report: CivicReport;
}

export const AIAnalysisCard: React.FC<AIAnalysisCardProps> = ({ report }) => {
  const { vision, image_url } = report;
  const detection = vision.detections[0];

  const getIssueEmoji = (type: string) => {
    switch (type) {
      case 'POTHOLE': return '🕳️';
      case 'GARBAGE': return '🗑️';
      case 'BROKEN_STREETLIGHT': return '💡';
      case 'WATER_LEAKAGE': return '💧';
      case 'DAMAGED_TRAFFIC_SIGN': return '🚸';
      case 'ROAD_DAMAGE': return '🚧';
      default: return '⚠️';
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-4 ring-indigo-50/50">
            <Scan className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">Computer Vision Inspection</h3>
            <p className="text-[11px] text-slate-500">Autonomous object detection & defect segmentation</p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">
          <Sparkles className="h-3 w-3 text-indigo-500" />
          {vision.model_source}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
        {/* Annotated Image with Bounding Box */}
        <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-slate-950 border border-slate-800">
          <img
            src={image_url}
            alt="Civic Issue Detection"
            className="h-full w-full object-cover"
          />

          {/* Bounding Box Visual Overlay */}
          {detection?.bounding_box && (
            <div
              className="absolute border-2 border-amber-400 bg-amber-400/20 rounded-md transition-all flex flex-col justify-between p-1"
              style={{
                left: `${detection.bounding_box.x}%`,
                top: `${detection.bounding_box.y}%`,
                width: `${detection.bounding_box.width}%`,
                height: `${detection.bounding_box.height}%`,
              }}
            >
              <span className="self-start rounded bg-amber-400 px-1 py-0.2 text-[9px] font-extrabold text-black uppercase tracking-tight shadow-xs">
                {detection.class} ({Math.round(detection.confidence * 100)}%)
              </span>
              <span className="self-end text-[8px] text-white/90 bg-black/50 px-1 rounded">
                CV Segment
              </span>
            </div>
          )}

          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between bg-black/60 px-2.5 py-1 rounded-md backdrop-blur-xs text-[10px] text-white">
            <span>Visual Evidence Frame</span>
            <span className="font-mono text-emerald-400 font-bold">
              Confidence: {Math.round(vision.confidence * 100)}%
            </span>
          </div>
        </div>

        {/* Vision Details */}
        <div className="space-y-4">
          <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Detected Civic Problem
            </span>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{getIssueEmoji(vision.issue_type)}</span>
              <div>
                <span className="text-lg font-black text-slate-900 tracking-tight">
                  {vision.issue_type.replace(/_/g, ' ')}
                </span>
                <p className="text-xs text-slate-600 mt-0.5">{vision.raw_description}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-600">Model Confidence</span>
              <span className="font-bold text-indigo-700 font-mono">
                {Math.round(vision.confidence * 100)}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500"
                style={{ width: `${vision.confidence * 100}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              *Model confidence reflects probabilistic visual defect matching against trained municipal datasets.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
