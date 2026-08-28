import React from 'react';
import {
  Activity,
  ArrowRight,
  Bot,
  Brain,
  Building2,
  Camera,
  CheckCircle2,
  Cpu,
  Eye,
  FileCheck,
  Flame,
  Globe,
  Layers,
  MapPin,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { CivicReport } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { RiskLegend } from '../components/RiskLegend';

interface HomePageProps {
  reports: CivicReport[];
  onNavigate: (path: string) => void;
  onSelectReport: (report: CivicReport) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  reports,
  onNavigate,
  onSelectReport,
}) => {
  const criticalReports = reports.filter((r) => r.risk.risk_level === 'CRITICAL');
  const recentReports = reports.slice(0, 4);

  return (
    <div className="space-y-12 py-6">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950 px-6 py-12 sm:px-12 sm:py-16 text-white shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 border border-indigo-400/30 px-3.5 py-1 text-xs font-bold text-indigo-300 backdrop-blur-md mb-6">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            Autonomous Agentic Civic Intelligence Platform
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Location-Aware Civic Intelligence & Automated Response
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
            Report civic defects via photograph and GPS. Our multi-agent computer vision & geospatial pipeline instantly evaluates defect severity, analyzes a 500-meter public exposure radius, computes trust credibility, and dispatches to the correct municipal wing.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              id="hero-btn-report"
              onClick={() => onNavigate('/report')}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/40 hover:bg-indigo-500 transition-all hover:scale-[1.02]"
            >
              <PlusCircle className="h-5 w-5" />
              Report Civic Problem
            </button>

            <button
              id="hero-btn-map"
              onClick={() => onNavigate('/map')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-5 py-3 text-sm font-bold text-slate-200 hover:bg-slate-800 hover:text-white transition-all backdrop-blur-xs"
            >
              <MapPin className="h-4 w-4 text-rose-400" />
              Explore Tamil Nadu Risk Map
            </button>

            <button
              id="hero-btn-dashboard"
              onClick={() => onNavigate('/dashboard')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700/60 bg-transparent px-4 py-3 text-xs font-bold text-slate-300 hover:bg-white/5 transition-colors"
            >
              Admin Command
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Live Counters */}
        <div className="relative z-10 mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-800/80 pt-6">
          <div>
            <div className="text-2xl font-black text-white">{reports.length}</div>
            <div className="text-xs text-slate-400 font-medium">Reports Processed</div>
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-400">
              {Math.round((reports.filter((r) => r.trust.trust_score >= 80).length / Math.max(1, reports.length)) * 100)}%
            </div>
            <div className="text-xs text-slate-400 font-medium">Verified High Confidence</div>
          </div>
          <div>
            <div className="text-2xl font-black text-rose-400">{criticalReports.length}</div>
            <div className="text-xs text-slate-400 font-medium">Critical Emergency Incidents</div>
          </div>
          <div>
            <div className="text-2xl font-black text-indigo-400">500m</div>
            <div className="text-xs text-slate-400 font-medium">Geospatial Context Radius</div>
          </div>
        </div>
      </section>

      {/* 6-Stage Agentic Architecture Section (Sections 2, 23) */}
      <section className="space-y-4">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Autonomous Multi-Agent Processing Pipeline
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Deterministic orchestration combining vision neural models, spatial proximity, and explainable risk matrices.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Agent 1 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 mb-3">
              <Camera className="h-5 w-5" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-sm">1. Vision Defect Detection</h3>
            <p className="text-xs text-slate-600 mt-1">
              Autonomous computer vision extracts problem categories (Pothole, Waste, Water Rupture, Lamppost) with bounding box coordinates and model confidence.
            </p>
          </div>

          {/* Agent 2 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mb-3">
              <Globe className="h-5 w-5" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-sm">2. 500m Context Intelligence</h3>
            <p className="text-xs text-slate-600 mt-1">
              Analyzes a configurable 500m perimeter around GPS coordinates, identifying schools, hospitals, transit bus stops, and road hierarchy.
            </p>
          </div>

          {/* Agent 3 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 mb-3">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-sm">3. Multi-Signal Trust Score</h3>
            <p className="text-xs text-slate-600 mt-1">
              Multi-signal credibility scoring (0–100) verifying visual signatures, text alignment, and image reuse without accusing citizens of fraud.
            </p>
          </div>

          {/* Agent 4 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 mb-3">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-sm">4. Duplicate Detection</h3>
            <p className="text-xs text-slate-600 mt-1">
              Spatial proximity & semantic similarity engine links duplicate citizen complaints into unified work orders while preserving crowd evidence.
            </p>
          </div>

          {/* Agent 5 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 mb-3">
              <Flame className="h-5 w-5" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-sm">5. Explainable Risk Matrix</h3>
            <p className="text-xs text-slate-600 mt-1">
              Separates Physical Defect Severity from Public Exposure Impact. Color-codes into Low, Moderate, High, and Critical SLA response tiers.
            </p>
          </div>

          {/* Agent 6 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 mb-3">
              <Building2 className="h-5 w-5" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-sm">6. Automated Routing & Ticket</h3>
            <p className="text-xs text-slate-600 mt-1">
              Auto-dispatches complaint to the responsible agency (Road Maintenance, Sanitation, TANGEDCO) and issues a trackable UP-000XXX work order.
            </p>
          </div>
        </div>
      </section>

      {/* Live Recent Reports Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
              Recent Live Reports in Tamil Nadu
            </h2>
            <p className="text-xs text-slate-500">Real-time civic issues processed by the pipeline</p>
          </div>

          <button
            onClick={() => onNavigate('/map')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
          >
            View all on Tamil Nadu Map
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recentReports.map((report) => (
            <div
              key={report.id}
              onClick={() => onSelectReport(report)}
              className="group cursor-pointer rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-16/10 overflow-hidden bg-slate-950">
                  <img
                    src={report.image_url}
                    alt={report.description}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 left-2">
                    <StatusBadge riskLevel={report.risk.risk_level} size="sm" />
                  </div>
                  <div className="absolute bottom-2 left-2 right-2 flex justify-between bg-black/60 px-2 py-0.5 rounded text-[10px] text-white">
                    <span>{report.vision.issue_type.replace(/_/g, ' ')}</span>
                    <span className="text-emerald-400 font-mono">
                      Trust: {report.trust.trust_score}%
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="font-mono text-indigo-700">{report.ticket_id}</span>
                    <span className="text-[10px] text-slate-400">{report.district}</span>
                  </div>

                  <p className="text-xs text-slate-700 font-medium line-clamp-2">
                    {report.description}
                  </p>
                </div>
              </div>

              <div className="p-4 pt-0 border-t border-slate-100 mt-2 flex items-center justify-between text-[11px] text-slate-500">
                <span className="truncate max-w-[130px]">{report.routing.department}</span>
                <StatusBadge status={report.status} size="sm" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
