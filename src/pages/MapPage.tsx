import React from 'react';
import { Layers, MapPin, Sparkles } from 'lucide-react';
import { CivicReport } from '../types';
import { RiskMap } from '../components/RiskMap';

interface MapPageProps {
  reports: CivicReport[];
  selectedReportId?: string | null;
  onSelectReport: (report: CivicReport) => void;
}

export const MapPage: React.FC<MapPageProps> = ({
  reports,
  selectedReportId,
  onSelectReport,
}) => {
  return (
    <div className="space-y-4 py-4 sm:py-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
              Tamil Nadu Civic Risk Intelligence Map
            </h1>
            <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-700 ring-1 ring-rose-600/20">
              Live GIS
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Interactive spatial visualization of defect reports, 500m proximity overlays, and color-coded risk severity.
          </p>
        </div>

        <div className="text-xs font-bold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
          {reports.length} Active Mapped Incidents
        </div>
      </div>

      {/* Main Map Component */}
      <RiskMap
        reports={reports}
        selectedReportId={selectedReportId}
        onSelectReport={onSelectReport}
        height="680px"
      />
    </div>
  );
};
