import React from 'react';
import { Compass, GraduationCap, Hospital, Bus, Navigation, MapPin } from 'lucide-react';
import { GeoContext } from '../types';

interface GeoContextCardProps {
  geo: GeoContext;
  latitude: number;
  longitude: number;
}

export const GeoContextCard: React.FC<GeoContextCardProps> = ({ geo, latitude, longitude }) => {
  const {
    radius_meters,
    location_name,
    district,
    nearby_features,
    road_context,
    distance_to_nearest_school_m,
    distance_to_nearest_hospital_m,
    distance_to_nearest_bus_stop_m,
    nearby_report_count,
  } = geo;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-4 ring-emerald-50/50">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">{radius_meters}m Geographic Context</h3>
            <p className="text-[11px] text-slate-500">Sensitive public infrastructure & transit exposure analysis</p>
          </div>
        </div>

        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
          {district}
        </span>
      </div>

      <div className="space-y-4">
        {/* Location header */}
        <div className="rounded-xl bg-slate-50 p-3 border border-slate-100 flex items-start gap-2.5">
          <MapPin className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-bold text-slate-800">{location_name}</div>
            <div className="font-mono text-[11px] text-slate-500 mt-0.5">
              GPS: {latitude.toFixed(5)}° N, {longitude.toFixed(5)}° E • {road_context}
            </div>
          </div>
        </div>

        {/* 500m Metric Grid (Section 9) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Schools */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-center">
            <div className="flex justify-center mb-1 text-indigo-600">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="text-xl font-black text-slate-800">{nearby_features.schools}</div>
            <div className="text-[10px] font-bold uppercase text-slate-500">Schools</div>
            {distance_to_nearest_school_m && (
              <div className="text-[9px] text-indigo-600 font-mono mt-0.5">~{distance_to_nearest_school_m}m away</div>
            )}
          </div>

          {/* Hospitals */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-center">
            <div className="flex justify-center mb-1 text-rose-600">
              <Hospital className="h-5 w-5" />
            </div>
            <div className="text-xl font-black text-slate-800">{nearby_features.hospitals}</div>
            <div className="text-[10px] font-bold uppercase text-slate-500">Hospitals</div>
            {distance_to_nearest_hospital_m && (
              <div className="text-[9px] text-rose-600 font-mono mt-0.5">~{distance_to_nearest_hospital_m}m away</div>
            )}
          </div>

          {/* Bus Stops */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-center">
            <div className="flex justify-center mb-1 text-amber-600">
              <Bus className="h-5 w-5" />
            </div>
            <div className="text-xl font-black text-slate-800">{nearby_features.bus_stops}</div>
            <div className="text-[10px] font-bold uppercase text-slate-500">Bus Stops</div>
            {distance_to_nearest_bus_stop_m && (
              <div className="text-[9px] text-amber-600 font-mono mt-0.5">~{distance_to_nearest_bus_stop_m}m away</div>
            )}
          </div>

          {/* Major Roads */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-center">
            <div className="flex justify-center mb-1 text-blue-600">
              <Navigation className="h-5 w-5" />
            </div>
            <div className="text-xl font-black text-slate-800">{nearby_features.major_roads}</div>
            <div className="text-[10px] font-bold uppercase text-slate-500">Arterial Roads</div>
            <div className="text-[9px] text-blue-600 font-mono mt-0.5">{nearby_features.residential_density} Density</div>
          </div>
        </div>

        <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100 text-[11px] text-slate-500">
          💡 <span className="font-semibold text-slate-700">Geospatial Intelligence Note: </span>
          Map data provides physical environmental exposure context while the citizen's photograph supplies empirical visual defect evidence.
        </div>
      </div>
    </div>
  );
};
