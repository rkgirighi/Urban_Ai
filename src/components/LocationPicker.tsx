import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2, Crosshair, MapPin, Navigation } from 'lucide-react';

interface LocationPickerProps {
  latitude: number | null;
  longitude: number | null;
  address?: string;
  district?: string;
  onLocationChange: (lat: number, lng: number, address?: string, district?: string) => void;
}

const TAMIL_NADU_CITIES = [
  { name: 'Chennai (Anna Nagar)', lat: 13.0850, lng: 80.2180, district: 'Chennai', addr: '2nd Avenue, Anna Nagar East, Chennai' },
  { name: 'Chennai (Guindy)', lat: 13.0067, lng: 80.2021, district: 'Chennai', addr: 'Guindy Industrial Estate, Chennai' },
  { name: 'Coimbatore (Gandhipuram)', lat: 11.0168, lng: 76.9558, district: 'Coimbatore', addr: 'Cross Cut Road, Gandhipuram, Coimbatore' },
  { name: 'Madurai (Temple Zone)', lat: 9.9195, lng: 78.1193, district: 'Madurai', addr: 'West Veli Street, Madurai' },
  { name: 'Tiruchirappalli (Thillai Nagar)', lat: 10.8271, lng: 78.6881, district: 'Tiruchirappalli', addr: '11th Cross Road, Thillai Nagar, Trichy' },
  { name: 'Salem (Omalur Road)', lat: 11.6643, lng: 78.1460, district: 'Salem', addr: 'Omalur Highway Bypass, Salem' },
  { name: 'Tirunelveli (Palayamkottai)', lat: 8.7139, lng: 77.7567, district: 'Tirunelveli', addr: 'High Ground Road, Tirunelveli' },
  { name: 'Vellore (Fort Area)', lat: 12.9202, lng: 79.1325, district: 'Vellore', addr: 'Fort Round Road, Vellore' },
];

export const LocationPicker: React.FC<LocationPickerProps> = ({
  latitude,
  longitude,
  address,
  district,
  onLocationChange,
}) => {
  const [isDetecting, setIsDetecting] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [manualLat, setManualLat] = useState(latitude ? latitude.toString() : '');
  const [manualLng, setManualLng] = useState(longitude ? longitude.toString() : '');

  useEffect(() => {
    if (latitude !== null) setManualLat(latitude.toString());
    if (longitude !== null) setManualLng(longitude.toString());
  }, [latitude, longitude]);

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser. Please select a city preset or enter coordinates manually.');
      return;
    }

    setIsDetecting(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsDetecting(false);
        const lat = Number(position.coords.latitude.toFixed(5));
        const lng = Number(position.coords.longitude.toFixed(5));
        onLocationChange(lat, lng, 'Browser Detected GPS Coordinate', 'Tamil Nadu Region');
      },
      (err) => {
        setIsDetecting(false);
        console.warn('Geolocation error:', err);
        if (err.code === 1) {
          setGeoError('GPS permission was denied by browser. Please choose from the Tamil Nadu city presets below or enter coordinates manually.');
        } else if (err.code === 2) {
          setGeoError('GPS location unavailable. Please select from the Tamil Nadu presets below.');
        } else {
          setGeoError('Location request timed out. Please choose a preset below.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleManualApply = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      alert('Please enter valid numeric latitude (-90 to 90) and longitude (-180 to 180).');
      return;
    }
    onLocationChange(lat, lng, address || 'Custom Map Coordinate', district || 'Tamil Nadu');
  };

  return (
    <div className="space-y-3">
      {/* Primary Detection & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <button
          id="btn-detect-gps"
          type="button"
          onClick={handleDetectGPS}
          disabled={isDetecting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-500 transition-colors disabled:opacity-60"
        >
          <Navigation className={`h-4 w-4 ${isDetecting ? 'animate-spin' : ''}`} />
          {isDetecting ? 'Detecting GPS...' : 'Auto-Detect Current GPS'}
        </button>

        {latitude !== null && longitude !== null ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <div>
              <span className="font-bold">GPS Locked: </span>
              <span className="font-mono text-emerald-800">
                {latitude.toFixed(4)}° N, {longitude.toFixed(4)}° E
              </span>
              {district && <span className="ml-1 font-semibold text-emerald-700">({district})</span>}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <MapPin className="h-4 w-4 text-slate-400" />
            <span>Select or detect GPS to enable 500m context intelligence</span>
          </div>
        )}
      </div>

      {/* Geolocation Denied / Fallback Alert */}
      {geoError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-800">Manual Location Selection Active</p>
            <p className="mt-0.5 text-amber-700">{geoError}</p>
          </div>
        </div>
      )}

      {/* Tamil Nadu Quick District / City Shortcuts */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5 block">
          Tamil Nadu City & Landmark Presets
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {TAMIL_NADU_CITIES.map((city) => {
            const isSelected =
              latitude !== null &&
              longitude !== null &&
              Math.abs(latitude - city.lat) < 0.001 &&
              Math.abs(longitude - city.lng) < 0.001;

            return (
              <button
                key={city.name}
                type="button"
                onClick={() => onLocationChange(city.lat, city.lng, city.addr, city.district)}
                className={`flex flex-col rounded-lg border p-2 text-left transition-all ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/80 ring-2 ring-indigo-600/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 truncate">{city.name}</span>
                  {isSelected && <span className="h-2 w-2 rounded-full bg-indigo-600 shrink-0" />}
                </div>
                <span className="text-[10px] text-slate-500 font-mono mt-0.5">
                  {city.lat.toFixed(3)}, {city.lng.toFixed(3)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Manual Input Accordion / Fallback */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <Crosshair className="h-3.5 w-3.5 text-slate-500" />
            Precise Coordinates (Latitude / Longitude)
          </span>
          <span className="text-[10px] text-slate-400">WGS84 Datum</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            id="input-manual-lat"
            type="number"
            step="0.0001"
            placeholder="Latitude (e.g. 13.0850)"
            value={manualLat}
            onChange={(e) => setManualLat(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono text-slate-800 focus:border-indigo-500 focus:outline-hidden"
          />
          <input
            id="input-manual-lng"
            type="number"
            step="0.0001"
            placeholder="Longitude (e.g. 80.2180)"
            value={manualLng}
            onChange={(e) => setManualLng(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono text-slate-800 focus:border-indigo-500 focus:outline-hidden"
          />
          <button
            id="btn-apply-coords"
            type="button"
            onClick={handleManualApply}
            className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700 transition-colors"
          >
            Apply Coordinates
          </button>
        </div>
      </div>
    </div>
  );
};
