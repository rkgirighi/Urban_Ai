import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  AlertTriangle,
  Building2,
  CheckCircle,
  Eye,
  Filter,
  Layers,
  MapPin,
  Maximize2,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import { CivicReport, IssueType, RiskLevel, TicketStatus } from '../types';
import { RiskLegend } from './RiskLegend';
import { StatusBadge } from './StatusBadge';

interface RiskMapProps {
  reports: CivicReport[];
  selectedReportId?: string | null;
  onSelectReport?: (report: CivicReport) => void;
  height?: string;
}

export const RiskMap: React.FC<RiskMapProps> = ({
  reports,
  selectedReportId,
  onSelectReport,
  height = '620px',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const circleLayerRef = useRef<L.Circle | null>(null);

  const [activeReport, setActiveReport] = useState<CivicReport | null>(null);
  const [filterIssueType, setFilterIssueType] = useState<string>('ALL');
  const [filterRiskLevel, setFilterRiskLevel] = useState<string>('ALL');
  const [filterDepartment, setFilterDepartment] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Initial center on Tamil Nadu geographic centroid
  const TAMIL_NADU_CENTER: [number, number] = [11.1271, 78.6569];

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: TAMIL_NADU_CENTER,
        zoom: 7,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      // Standard High-Performance OpenStreetMap Tile Layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | UrbanPulse AI',
        maxZoom: 19,
      }).addTo(map);

      const markersGroup = L.layerGroup().addTo(map);
      markersGroupRef.current = markersGroup;
      mapInstanceRef.current = map;
    }

    return () => {
      // Keep map alive or clean on unmount
    };
  }, []);

  // Filter Reports
  const filteredReports = reports.filter((r) => {
    if (filterIssueType !== 'ALL' && r.vision.issue_type !== filterIssueType) return false;
    if (filterRiskLevel !== 'ALL' && r.risk.risk_level !== filterRiskLevel) return false;
    if (filterDepartment !== 'ALL' && r.routing.department !== filterDepartment) return false;
    if (filterStatus !== 'ALL' && r.status !== filterStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        r.description.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q) ||
        r.ticket_id.toLowerCase().includes(q) ||
        (r.address && r.address.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  // Render Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersGroupRef.current) return;

    const markersGroup = markersGroupRef.current;
    markersGroup.clearLayers();

    filteredReports.forEach((report) => {
      const isCritical = report.risk.risk_level === 'CRITICAL';
      const isHigh = report.risk.risk_level === 'HIGH';
      const isModerate = report.risk.risk_level === 'MODERATE';

      let markerColor = '#10B981'; // LOW Green
      let pulseClass = '';
      if (isCritical) {
        markerColor = '#E11D48'; // CRITICAL Red
        pulseClass = 'pulse-marker-critical';
      } else if (isHigh) {
        markerColor = '#F97316'; // HIGH Orange
        pulseClass = 'pulse-marker-high';
      } else if (isModerate) {
        markerColor = '#F59E0B'; // MODERATE Yellow
      }

      const iconHtml = `
        <div class="relative flex items-center justify-center">
          <div class="h-6 w-6 rounded-full border-2 border-white text-white shadow-lg flex items-center justify-center font-bold text-[10px] ${pulseClass}" style="background-color: ${markerColor};">
            ${report.risk.risk_score}
          </div>
          ${isCritical ? '<span class="absolute -top-1 -right-1 flex h-2.5 w-2.5"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span><span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600"></span></span>' : ''}
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-div-icon',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([report.latitude, report.longitude], { icon: customIcon });

      marker.on('click', () => {
        setActiveReport(report);
        if (onSelectReport) onSelectReport(report);

        // Render 500m context circle
        if (mapInstanceRef.current) {
          if (circleLayerRef.current) {
            mapInstanceRef.current.removeLayer(circleLayerRef.current);
          }
          const circle = L.circle([report.latitude, report.longitude], {
            radius: 500,
            color: markerColor,
            fillColor: markerColor,
            fillOpacity: 0.15,
            weight: 2,
            dashArray: '4, 6',
          }).addTo(mapInstanceRef.current);
          circleLayerRef.current = circle;

          mapInstanceRef.current.panTo([report.latitude, report.longitude], { animate: true });
        }
      });

      markersGroup.addLayer(marker);
    });
  }, [filteredReports]);

  // Sync external selectedReportId
  useEffect(() => {
    if (selectedReportId) {
      const rep = reports.find((r) => r.id === selectedReportId || r.ticket_id === selectedReportId);
      if (rep) {
        setActiveReport(rep);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([rep.latitude, rep.longitude], 14, { animate: true });
        }
      }
    }
  }, [selectedReportId, reports]);

  const resetMapView = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView(TAMIL_NADU_CENTER, 7, { animate: true });
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col">
      {/* Map Control Filter Bar */}
      <div className="border-b border-slate-200 bg-slate-50/90 p-3 sm:p-4 backdrop-blur-xs flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative min-w-[200px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search location, district, ticket..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          {/* Issue Filter */}
          <select
            value={filterIssueType}
            onChange={(e) => setFilterIssueType(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-hidden"
          >
            <option value="ALL">All Civic Problems</option>
            <option value="POTHOLE">Potholes</option>
            <option value="GARBAGE">Garbage</option>
            <option value="WATER_LEAKAGE">Water Leakage</option>
            <option value="BROKEN_STREETLIGHT">Broken Streetlights</option>
            <option value="DAMAGED_TRAFFIC_SIGN">Traffic Signs</option>
            <option value="ROAD_DAMAGE">Road Damage</option>
          </select>

          {/* Risk Level Filter */}
          <select
            value={filterRiskLevel}
            onChange={(e) => setFilterRiskLevel(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-hidden"
          >
            <option value="ALL">All Risk Levels</option>
            <option value="CRITICAL">🔴 Critical Risk (76–100)</option>
            <option value="HIGH">🟠 High Risk (51–75)</option>
            <option value="MODERATE">🟡 Moderate Risk (26–50)</option>
            <option value="LOW">🟢 Low Risk (0–25)</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-600">
            {filteredReports.length} {filteredReports.length === 1 ? 'Incident' : 'Incidents'}
          </span>
          <button
            onClick={resetMapView}
            title="Reset Map to Tamil Nadu Overview"
            className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Leaflet Map Canvas */}
      <div className="relative w-full" style={{ height }}>
        <div ref={mapContainerRef} className="h-full w-full z-0" />

        {/* Legend Overlay */}
        <div className="absolute bottom-4 left-4 z-20 max-w-sm hidden sm:block">
          <RiskLegend />
        </div>

        {/* Selected Incident Drawer / Popup Card (Section 18) */}
        {activeReport && (
          <div className="absolute top-4 right-4 z-30 w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-right-4 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-extrabold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                  {activeReport.ticket_id}
                </span>
                <StatusBadge riskLevel={activeReport.risk.risk_level} size="sm" />
              </div>
              <button
                onClick={() => {
                  setActiveReport(null);
                  if (circleLayerRef.current && mapInstanceRef.current) {
                    mapInstanceRef.current.removeLayer(circleLayerRef.current);
                  }
                }}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Photo & Vision Detection */}
              <div className="relative aspect-16/9 overflow-hidden rounded-lg bg-slate-950">
                <img
                  src={activeReport.image_url}
                  alt="Incident"
                  className="h-full w-full object-cover"
                />
                <div className="absolute bottom-1 left-1 right-1 flex justify-between bg-black/60 px-2 py-0.5 rounded text-[10px] text-white">
                  <span>{activeReport.vision.issue_type.replace('_', ' ')}</span>
                  <span className="text-emerald-400 font-mono">
                    CV: {Math.round(activeReport.vision.confidence * 100)}%
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-700 font-medium line-clamp-2">
                "{activeReport.description}"
              </p>

              {/* Location Context */}
              <div className="text-[11px] text-slate-500 flex items-start gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0 mt-0.5" />
                <span>{activeReport.address || `${activeReport.district}, Tamil Nadu`}</span>
              </div>

              {/* Multi-Signal Metrics Grid */}
              <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
                <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                  <span className="text-[9px] text-slate-400 block font-bold uppercase">Trust</span>
                  <span className="font-black text-slate-800">{activeReport.trust.trust_score}%</span>
                </div>
                <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                  <span className="text-[9px] text-slate-400 block font-bold uppercase">Impact</span>
                  <span className="font-black text-indigo-700">{activeReport.risk.impact_score}%</span>
                </div>
                <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                  <span className="text-[9px] text-slate-400 block font-bold uppercase">Risk</span>
                  <span className="font-black text-rose-600">{activeReport.risk.risk_score}%</span>
                </div>
              </div>

              {/* Department & Status */}
              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                <span className="text-slate-500 font-medium truncate max-w-[170px]">
                  {activeReport.routing.department}
                </span>
                <StatusBadge status={activeReport.status} size="sm" />
              </div>

              {/* Action */}
              <button
                onClick={() => {
                  window.location.hash = `/tickets/${activeReport.id}`;
                }}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-colors shadow-sm"
              >
                <Ticket className="h-3.5 w-3.5" />
                Open Full Ticket & Audit History
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
