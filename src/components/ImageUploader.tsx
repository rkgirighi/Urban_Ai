import React, { useState } from 'react';
import { Camera, Image as ImageIcon, Sparkles, Upload, X } from 'lucide-react';
import { CameraCapture } from './CameraCapture';

interface SamplePreset {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
  description: string;
  lat: number;
  lng: number;
  locationName: string;
  district: string;
}

const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'pothole-sample',
    name: 'Chennai Pothole',
    category: 'POTHOLE',
    imageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
    description: 'Deep road crater in middle of road near school entrance in Anna Nagar East.',
    lat: 13.0850,
    lng: 80.2180,
    locationName: '2nd Avenue, Anna Nagar East, Chennai',
    district: 'Chennai',
  },
  {
    id: 'garbage-sample',
    name: 'Coimbatore Garbage',
    category: 'GARBAGE',
    imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
    description: 'Municipal waste bin overflowing onto main walking pavement near Gandhipuram bus terminal.',
    lat: 11.0168,
    lng: 76.9558,
    locationName: 'Cross Cut Road, Gandhipuram, Coimbatore',
    district: 'Coimbatore',
  },
  {
    id: 'water-leak-sample',
    name: 'Madurai Water Burst',
    category: 'WATER_LEAKAGE',
    imageUrl: 'https://images.unsplash.com/photo-1508873696983-2df5293cb32b?auto=format&fit=crop&w=800&q=80',
    description: 'Heavy municipal water pipeline leakage flooding the bazaar road near Meenakshi temple.',
    lat: 9.9195,
    lng: 78.1193,
    locationName: 'West Veli Street, Madurai',
    district: 'Madurai',
  },
  {
    id: 'light-sample',
    name: 'Trichy Broken Light',
    category: 'BROKEN_STREETLIGHT',
    imageUrl: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=800&q=80',
    description: 'Streetlight pole tilted at 45 degrees with exposed wiring dangling near walking path.',
    lat: 10.8271,
    lng: 78.6881,
    locationName: '11th Cross, Thillai Nagar, Tiruchirappalli',
    district: 'Tiruchirappalli',
  },
  {
    id: 'sign-sample',
    name: 'Salem Sign Damage',
    category: 'DAMAGED_TRAFFIC_SIGN',
    imageUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
    description: 'Speed limit warning sign completely knocked down and bent on highway service road.',
    lat: 11.6643,
    lng: 78.1460,
    locationName: 'Omalur Highway Junction, Salem',
    district: 'Salem',
  },
  {
    id: 'test-suspicious',
    name: 'Suspicious Test',
    category: 'SUSPICIOUS_DEMO',
    imageUrl: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=800&q=80',
    description: 'Random non-civic photo with vague claim of sinkhole.',
    lat: 8.7139,
    lng: 77.7567,
    locationName: 'High Ground, Tirunelveli',
    district: 'Tirunelveli',
  },
];

interface ImageUploaderProps {
  imageUrl: string;
  onImageSelected: (url: string) => void;
  onApplyPreset?: (preset: SamplePreset) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  imageUrl,
  onImageSelected,
  onApplyPreset,
}) => {
  const [showCamera, setShowCamera] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        onImageSelected(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload Zone */}
      {imageUrl ? (
        <div className="relative overflow-hidden rounded-xl border border-slate-300 bg-slate-900 group aspect-16/9 sm:aspect-2/1 max-h-72">
          <img
            src={imageUrl}
            alt="Civic Issue Uploaded"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-80" />
          
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded bg-black/60 px-2 py-1 text-xs font-semibold text-white backdrop-blur-xs">
              <ImageIcon className="h-3.5 w-3.5 text-emerald-400" />
              Image Loaded & Ready for Vision Detection
            </span>
            <button
              id="btn-remove-image"
              type="button"
              onClick={() => onImageSelected('')}
              className="rounded-lg bg-rose-600/90 p-1.5 text-white hover:bg-rose-700 shadow-md backdrop-blur-xs transition-colors"
              title="Remove image"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-all ${
            dragActive
              ? 'border-indigo-500 bg-indigo-50/50 scale-[1.01]'
              : 'border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50/50'
          }`}
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-8 ring-indigo-50/50 mb-4">
            <Upload className="h-7 w-7" />
          </div>

          <h3 className="text-base font-bold text-slate-800">
            Upload or Capture Problem Photo
          </h3>
          <p className="mt-1 text-xs text-slate-500 max-w-sm">
            Drag & drop an image, upload from device, or use your camera. High resolution helps our Computer Vision model detect severity accurately.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <label
              htmlFor="image-file-input"
              className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-500 transition-colors"
            >
              <Upload className="h-4 w-4" />
              Choose File
              <input
                id="image-file-input"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <button
              id="btn-open-camera"
              type="button"
              onClick={() => setShowCamera(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              <Camera className="h-4 w-4 text-indigo-600" />
              Take Live Photo
            </button>
          </div>
        </div>
      )}

      {/* Quick Test Presets (Zero friction hackathon evaluator shortcut) */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Quick Demo Presets (1-Click Test Scenarios)
          </span>
          <span className="text-[10px] text-slate-400 font-medium">Tamil Nadu Incidents</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {SAMPLE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onImageSelected(preset.imageUrl);
                if (onApplyPreset) onApplyPreset(preset);
              }}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 text-left shadow-2xs hover:border-indigo-300 hover:bg-indigo-50/40 transition-all group"
            >
              <img
                src={preset.imageUrl}
                alt={preset.name}
                className="h-10 w-10 rounded-md object-cover shrink-0 border border-slate-100 group-hover:scale-105 transition-transform"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800 truncate group-hover:text-indigo-600">
                  {preset.name}
                </div>
                <div className="text-[10px] text-slate-500 truncate">{preset.category.replace('_', ' ')}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {showCamera && (
        <CameraCapture
          onCapture={(dataUrl) => onImageSelected(dataUrl)}
          onClose={() => setShowCamera(false)}
        />
      )}
    </div>
  );
};
