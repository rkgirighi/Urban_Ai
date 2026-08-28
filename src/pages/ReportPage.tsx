import React, { useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  FileText,
  MapPin,
  Send,
  Sparkles,
  Zap,
} from 'lucide-react';
import { CivicReport, CreateReportPayload } from '../types';
import { ImageUploader } from '../components/ImageUploader';
import { LocationPicker } from '../components/LocationPicker';
import { LoadingAnalysis } from '../components/LoadingAnalysis';

interface ReportPageProps {
  onSubmitReport: (payload: CreateReportPayload) => Promise<CivicReport>;
  onReportCompleted: (report: CivicReport) => void;
}

const TEMPLATE_DESCRIPTIONS = [
  'Deep road pothole near school crossing causing traffic bottlenecks and vehicle damage.',
  'Municipal solid waste bin overflowing onto the pedestrian footpath creating foul odor and hygiene hazard.',
  'Underground potable water supply pipe ruptured, flooding main commercial road with heavy water loss.',
  'Streetlight lamppost bent and non-functional with loose electrical wiring exposed to pedestrians.',
  'Highway speed limit and lane warning sign knocked down and flattened on road divider.',
];

export const ReportPage: React.FC<ReportPageProps> = ({
  onSubmitReport,
  onReportCompleted,
}) => {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [address, setAddress] = useState<string>('');
  const [district, setDistrict] = useState<string>('Tamil Nadu');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleApplyPreset = (preset: any) => {
    setImageUrl(preset.imageUrl);
    setDescription(preset.description);
    setLatitude(preset.lat);
    setLongitude(preset.lng);
    setAddress(preset.locationName);
    setDistrict(preset.district);
  };

  const handleLocationChange = (lat: number, lng: number, addr?: string, dist?: string) => {
    setLatitude(lat);
    setLongitude(lng);
    if (addr) setAddress(addr);
    if (dist) setDistrict(dist);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!imageUrl) {
      setErrorMessage('Please upload or capture a photo of the civic defect.');
      return;
    }

    if (!description.trim()) {
      setErrorMessage('Please enter a brief text description of what problem you are observing.');
      return;
    }

    if (latitude === null || longitude === null) {
      setErrorMessage('Please capture GPS coordinates or select a Tamil Nadu location preset.');
      return;
    }

    setIsLoading(true);

    try {
      const payload: CreateReportPayload = {
        image_url: imageUrl,
        description: description.trim(),
        latitude,
        longitude,
        address: address || `${district}, Tamil Nadu`,
        district: district || 'Tamil Nadu',
      };

      const result = await onSubmitReport(payload);
      // Wait slightly so the animated loading sequence feels complete and satisfying
      setTimeout(() => {
        setIsLoading(false);
        onReportCompleted(result);
      }, 3500);
    } catch (err: any) {
      setIsLoading(false);
      console.error('Error submitting report:', err);
      setErrorMessage(err.message || 'Failed to analyze civic report. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="py-12">
        <LoadingAnalysis description={description} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-6 sm:py-8 space-y-6">
      {/* Page Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-indigo-600/20">
          <Zap className="h-3.5 w-3.5" />
          Autonomous Citizen Incident Filing
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Report Civic & Infrastructure Defect
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
          Capture photographic evidence and GPS coordinates. UrbanPulse AI autonomously runs CV object detection, evaluates 500m public exposure, checks duplicate clusters, and generates an official municipal work order.
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Submission Incomplete</span>
            <p className="mt-0.5 text-rose-700">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        {/* Step 1: Photographic Evidence */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] text-white font-bold">1</span>
              Photo Evidence <span className="text-rose-500">*</span>
            </label>
            <span className="text-xs text-slate-400">Processed by Computer Vision</span>
          </div>

          <ImageUploader
            imageUrl={imageUrl}
            onImageSelected={(url) => setImageUrl(url)}
            onApplyPreset={handleApplyPreset}
          />
        </div>

        {/* Step 2: Description */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] text-white font-bold">2</span>
              Problem Description <span className="text-rose-500">*</span>
            </label>
            <span className="text-xs text-slate-400">Semantic & consistency check</span>
          </div>

          <textarea
            id="input-report-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue in detail (e.g., Deep pothole causing skidding near school gate on 2nd Avenue...)"
            className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
          />

          {/* Contextual description templates */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Quick Suggest:</span>
            {TEMPLATE_DESCRIPTIONS.map((tpl, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setDescription(tpl)}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 transition-colors truncate max-w-[220px]"
                title={tpl}
              >
                {tpl}
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Location Coordinates */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] text-white font-bold">3</span>
              Incident GPS Location <span className="text-rose-500">*</span>
            </label>
            <span className="text-xs text-slate-400">Triggers 500m context intelligence</span>
          </div>

          <LocationPicker
            latitude={latitude}
            longitude={longitude}
            address={address}
            district={district}
            onLocationChange={handleLocationChange}
          />
        </div>

        {/* Submit Button */}
        <div className="pt-4 border-t border-slate-100">
          <button
            id="btn-submit-report"
            type="submit"
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all hover:scale-[1.005]"
          >
            <Sparkles className="h-4 w-4" />
            Analyze & File Civic Report with UrbanPulse AI
          </button>
          <p className="text-center text-[11px] text-slate-400 mt-2">
            Multi-signal verification runs in real-time. No sensitive personal data is publicly disclosed.
          </p>
        </div>
      </form>
    </div>
  );
};
