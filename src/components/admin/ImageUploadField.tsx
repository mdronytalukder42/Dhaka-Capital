import React, { useState } from 'react';
import { Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { MediaLibraryItem } from '../../types/cms.ts';
import { SafeImage } from '../SafeImage.tsx';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  category?: 'project' | 'service' | 'client' | 'team' | 'general';
  onChange: (url: string) => void;
  mediaLibrary?: MediaLibraryItem[];
  onUploaded?: (item: MediaLibraryItem) => void;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  category = 'general',
  onChange,
  mediaLibrary = [],
  onUploaded,
}) => {
  const [uploading, setUploading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', category);
      formData.append('title', file.name.replace(/\.[^.]+$/, ''));
      const res = await authFetch('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Upload failed.');
      }
      onChange(json.item.url);
      onUploaded?.(json.item);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-28 h-20 rounded-md border border-slate-200 bg-slate-50 overflow-hidden shrink-0">
          {value ? (
            <SafeImage src={value} alt={label} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400">
              <ImageIcon className="w-6 h-6" />
            </div>
          )}
        </div>
        <div className="flex-1 w-full space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/assets/dctc/... or https://..."
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#087A55]/30 focus:border-[#087A55]"
          />
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#087A55]/30 bg-[#F4F8F6] hover:bg-[#087A55]/10 text-[#064E3B] text-xs font-semibold cursor-pointer transition-colors">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              {uploading ? 'Uploading...' : 'Upload Image'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                disabled={uploading}
                onChange={handleFileChange}
              />
            </label>
            {mediaLibrary.length > 0 && (
              <button
                type="button"
                onClick={() => setPickerOpen((prev) => !prev)}
                className="px-3 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium"
              >
                {pickerOpen ? 'Hide Library' : 'Choose From Library'}
              </button>
            )}
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-500 hover:text-red-600"
              >
                <X className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>

      {pickerOpen && mediaLibrary.length > 0 && (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-md max-h-48 overflow-y-auto">
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {mediaLibrary.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onChange(item.url);
                  setPickerOpen(false);
                }}
                title={item.title}
                className={`aspect-square rounded border-2 overflow-hidden bg-white ${
                  value === item.url ? 'border-[#087A55]' : 'border-transparent hover:border-slate-300'
                }`}
              >
                <SafeImage src={item.url} alt={item.title} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
