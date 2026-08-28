import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  Eye,
  FileCheck,
  Layers,
  MapPin,
  PlusCircle,
  Scan,
  Send,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Ticket,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CivicReport, TicketStatus } from '../types';
import { GeoContextCard } from '../components/GeoContextCard';
import { DuplicateCard } from '../components/DuplicateCard';
import { TicketCard } from '../components/TicketCard';

interface ReportResultPageProps {
  report: CivicReport;
  onNavigate: (path: string) => void;
  onSelectRelatedReport?: (reportId: string) => void;
  onStatusChange?: (reportId: string, status: TicketStatus, note?: string) => void;
}

export const ReportResultPage: React.FC<ReportResultPageProps> = ({
  report,
  onNavigate,
  onSelectRelatedReport,
  onStatusChange,
}) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'GEO_CONTEXT' | 'DUPLICATES' | 'TICKET_AUDIT'>('OVERVIEW');
  const [isApproving, setIsApproving] = useState(false);
  const [copied, setCopied] = useState(false);

  // Fire celebration confetti on initial report view
  useEffect(() => {
    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // safe fallback
    }
  }, [report.id]);

  const handleCopyTicketId = () => {
    navigator.clipboard.writeText(report.ticket_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleQuickApprove = () => {
    if (!onStatusChange) return;
    setIsApproving(true);
    onStatusChange(report.id, 'ASSIGNED', 'Quick-approved by Municipal Duty Officer via Control Dashboard');
    setTimeout(() => setIsApproving(false), 800);
  };

  const handleMarkSuspicious = () => {
    if (!onStatusChange) return;
    onStatusChange(report.id, 'UNDER_REVIEW', 'Flagged for desk verification and re-survey');
  };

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

  const detection = report.vision.detections[0];

  return (
    <div className="space-y-6 py-4 sm:py-6">
      {/* Top Header matching Professional Polish aesthetic */}
      <header className="bg-white rounded-xl border border-slate-200 px-5 sm:px-6 py-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('/')}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs"
            title="Return to Control Center"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-bold border border-red-100 uppercase tracking-tighter">
              Live Incident Review
            </span>
            <div className="flex items-center gap-2">
              <h1 className="text-slate-900 font-bold text-base sm:text-lg">
                Ticket: #{report.ticket_id}
              </h1>
              <button
                type="button"
                onClick={handleCopyTicketId}
                className="text-slate-400 hover:text-slate-700 p-1 rounded transition-colors"
                title="Copy Ticket ID"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              {copied && <span className="text-[10px] text-emerald-600 font-bold">Copied</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('/report')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors"
          >
            <PlusCircle className="h-3.5 w-3.5 text-indigo-600" />
            <span>New Report</span>
          </button>

          <button
            onClick={() => onNavigate('/map')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-500 transition-colors"
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>View on GIS Map</span>
          </button>
        </div>
      </header>

      {/* Main Two-Column Polish Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Visual Evidence Card & 3 Metric Cards */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Visual Evidence Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row">
            {/* Visual Evidence Preview (Left 2/5 on desktop) */}
            <div className="md:w-2/5 bg-slate-950 min-h-64 relative flex items-center justify-center overflow-hidden">
              <img
                src={report.image_url}
                alt="Civic Issue Defect Evidence"
                className="h-full w-full object-cover min-h-[260px]"
              />

              {/* Top mono REF tag */}
              <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md text-white text-[10px] px-2 py-1 rounded font-mono border border-white/10">
                REF: {report.ticket_id}.JPG
              </div>

              {/* Bounding Box Visual Overlay */}
              {detection?.bounding_box && (
                <div
                  className="absolute border-2 border-amber-400 bg-amber-400/20 rounded transition-all flex flex-col justify-between p-1 pointer-events-none"
                  style={{
                    left: `${detection.bounding_box.x}%`,
                    top: `${detection.bounding_box.y}%`,
                    width: `${detection.bounding_box.width}%`,
                    height: `${detection.bounding_box.height}%`,
                  }}
                >
                  <span className="self-start rounded bg-amber-400 px-1 py-0.5 text-[8px] font-extrabold text-black uppercase tracking-tight shadow-xs">
                    {detection.class} ({Math.round(detection.confidence * 100)}%)
                  </span>
                </div>
              )}

              {/* Bottom Right Vision Confidence Badge */}
              <div className="absolute bottom-3 right-3 bg-indigo-600 text-white px-2.5 py-1 rounded text-xs font-bold shadow-md">
                Vision: {Math.round(report.vision.confidence * 100)}%
              </div>
            </div>

            {/* Evidence Details (Right 3/5) */}
            <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <span>{getIssueEmoji(report.vision.issue_type)}</span>
                    <span>{report.vision.issue_type.replace(/_/g, ' ')}</span>
                  </h2>
                  <p className="text-slate-500 text-xs sm:text-sm mt-1 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                    <span>
                      {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)} • {report.address || `${report.district} District Road`}
                    </span>
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="block text-[10px] uppercase text-slate-400 font-bold tracking-widest mb-0.5">
                    Report Confidence
                  </span>
                  <div className="text-2xl font-black text-indigo-600 leading-none font-mono">
                    {report.trust.trust_score}%
                  </div>
                </div>
              </div>

              {/* Citizen description block */}
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                "{report.description}"
              </p>

              {/* 4-Grid Micro Stats */}
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                <div className="bg-slate-50 border border-slate-100 p-2 rounded-md text-center">
                  <span className="block text-[10px] text-slate-400 uppercase font-bold truncate">Schools</span>
                  <span className="text-base sm:text-lg font-bold text-slate-800 font-mono">
                    {report.geo_context.nearby_features.schools.toString().padStart(2, '0')}
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-100 p-2 rounded-md text-center">
                  <span className="block text-[10px] text-slate-400 uppercase font-bold truncate">Hospitals</span>
                  <span className="text-base sm:text-lg font-bold text-slate-800 font-mono">
                    {report.geo_context.nearby_features.hospitals.toString().padStart(2, '0')}
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-100 p-2 rounded-md text-center">
                  <span className="block text-[10px] text-slate-400 uppercase font-bold truncate">Bus Stops</span>
                  <span className="text-base sm:text-lg font-bold text-slate-800 font-mono">
                    {report.geo_context.nearby_features.bus_stops.toString().padStart(2, '0')}
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-100 p-2 rounded-md text-center">
                  <span className="block text-[10px] text-slate-400 uppercase font-bold truncate">Related</span>
                  <span className="text-base sm:text-lg font-bold text-slate-800 font-mono">
                    {(report.duplicate.related_report_ids.length || report.geo_context.nearby_report_count || 1).toString().padStart(2, '0')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Column Key Metric Blocks */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {/* Trust Score Card */}
            <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500" />
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                Trust Score
              </span>
              <div className="text-4xl sm:text-5xl font-black text-emerald-600 font-mono">
                {report.trust.trust_score}
              </div>
              <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded mt-2 font-bold uppercase tracking-wider">
                {report.trust.status.replace(/_/g, ' ')}
              </span>
            </div>

            {/* Severity Score Card */}
            <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-orange-500" />
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                Severity Score
              </span>
              <div className="text-4xl sm:text-5xl font-black text-orange-600 font-mono">
                {report.risk.severity_score}
              </div>
              <span className="text-xs text-slate-500 mt-2 font-medium">
                Physical Defect Extent
              </span>
            </div>

            {/* Risk Index Card */}
            <div className="bg-white p-5 sm:p-6 rounded-xl border border-red-200 shadow-sm flex flex-col items-center justify-center relative overflow-hidden bg-red-50/20">
              <div className="absolute top-0 left-0 w-1 h-full bg-red-600" />
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                Risk Index
              </span>
              <div className="text-4xl sm:text-5xl font-black text-red-600 font-mono">
                {report.risk.risk_score}
              </div>
              <span className="text-[10px] text-red-700 bg-red-100 px-2.5 py-1 rounded mt-2 font-bold uppercase tracking-wider">
                {report.risk.risk_level} Priority
              </span>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Analysis & Dispatch Box */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 sm:p-6 flex flex-col h-full justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
                Analysis & Dispatch
              </h3>

              <div className="space-y-3">
                <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                  <span className="text-xs sm:text-sm text-slate-500">Department</span>
                  <span className="text-xs sm:text-sm font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded">
                    {report.routing.department}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                  <span className="text-xs sm:text-sm text-slate-500">Status</span>
                  <span className="text-xs sm:text-sm font-bold text-amber-600 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                    {report.status}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                  <span className="text-xs sm:text-sm text-slate-500">Impact Zone</span>
                  <span className="text-xs sm:text-sm font-bold text-slate-800">
                    {report.risk.impact_score > 60 ? 'High Public Exposure' : 'Moderate Public Exposure'}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                  <span className="text-xs sm:text-sm text-slate-500">Target SLA</span>
                  <span className="text-xs sm:text-sm font-mono font-bold text-indigo-600">
                    {report.risk.recommended_sla_hours} Hours
                  </span>
                </div>

                {/* Dark AI Reasoning Engine Card matching user design */}
                <div className="mt-4 bg-slate-900 rounded-lg p-4 text-white">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-wide flex items-center gap-1.5">
                    <Sparkles className="h-3 w-3 text-indigo-400" />
                    AI Reasoning Engine
                  </h4>
                  <p className="text-xs leading-relaxed text-slate-300 italic">
                    "{report.routing.reason || `Calculated ${report.risk.risk_level.toLowerCase()} risk index based on ${report.vision.issue_type.toLowerCase().replace(/_/g, ' ')} detection near sensitive civic amenities. Trust signals are highly consistent across GPS and visual metadata.`}"
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={handleQuickApprove}
                disabled={isApproving || report.status === 'ASSIGNED' || report.status === 'RESOLVED'}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold text-xs sm:text-sm shadow-md shadow-indigo-600/30 hover:bg-indigo-500 active:scale-[0.99] transition-all disabled:opacity-50"
              >
                {report.status === 'ASSIGNED' ? 'DISPATCHED TO FIELD TEAM' : 'APPROVE & ASSIGN TEAM'}
              </button>

              <button
                type="button"
                onClick={handleMarkSuspicious}
                className="w-full bg-white text-slate-700 border border-slate-200 py-2.5 rounded-lg font-bold text-xs hover:bg-slate-50 transition-all"
              >
                FLAG FOR DESK RE-SURVEY
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Deep Inspection Module Tabs */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'OVERVIEW'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Multi-Signal Audit Trail
          </button>

          <button
            onClick={() => setActiveTab('GEO_CONTEXT')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'GEO_CONTEXT'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            500m Geographic Context
          </button>

          <button
            onClick={() => setActiveTab('DUPLICATES')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'DUPLICATES'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Duplicate & Crowd Proximity
          </button>

          <button
            onClick={() => setActiveTab('TICKET_AUDIT')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'TICKET_AUDIT'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Official Work Order Card
          </button>
        </div>

        {/* Tab Contents */}
        {activeTab === 'OVERVIEW' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GeoContextCard
              geo={report.geo_context}
              latitude={report.latitude}
              longitude={report.longitude}
            />
            <DuplicateCard
              duplicate={report.duplicate}
              onViewRelated={(id) => onSelectRelatedReport && onSelectRelatedReport(id)}
            />
          </div>
        )}

        {activeTab === 'GEO_CONTEXT' && (
          <GeoContextCard
            geo={report.geo_context}
            latitude={report.latitude}
            longitude={report.longitude}
          />
        )}

        {activeTab === 'DUPLICATES' && (
          <DuplicateCard
            duplicate={report.duplicate}
            onViewRelated={(id) => onSelectRelatedReport && onSelectRelatedReport(id)}
          />
        )}

        {activeTab === 'TICKET_AUDIT' && (
          <TicketCard
            report={report}
            onNavigateMap={() => onNavigate('/map')}
            onStatusChange={(status) => onStatusChange && onStatusChange(report.id, status)}
          />
        )}
      </div>
    </div>
  );
};
