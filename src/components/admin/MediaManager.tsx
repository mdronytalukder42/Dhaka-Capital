import React, { useMemo, useState } from 'react';
import { Copy, Loader2, Trash2, Upload, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { MediaLibraryItem } from '../../types/cms.ts';
import { SafeImage } from '../SafeImage.tsx';
import { ConfirmModal } from './AdminUi.tsx';

interface MediaManagerProps {
  media: MediaLibraryItem[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

const CATEGORIES = ['all', 'project', 'service', 'client', 'team', 'general'];

export const MediaManager: React.FC<MediaManagerProps> = ({ media, onRefresh, onToast }) => {
  const [category, setCategory] = useState('all');
  const [uploadCategory, setUploadCategory] = useState('general');
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<MediaLibraryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaLibraryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    if (category === 'all') return media;
    return media.filter((m) => m.category === category);
  }, [media, category]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('category', uploadCategory);
        fd.append('title', file.name.replace(/\.[^.]+$/, ''));
        const res = await authFetch('/api/admin/media/upload', { method: 'POST', body: fd });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Upload failed.');
      }
      await onRefresh();
      onToast('success', `Uploaded ${files.length} image(s) to Media Library.`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      onToast('success', 'Image URL copied to clipboard.');
    } catch {
      onToast('error', 'Could not copy URL.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await authFetch(`/api/admin/media/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete image.');
      await onRefresh();
      setDeleteTarget(null);
      onToast('success', 'Image removed from library.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg p-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium capitalize rounded transition-colors ${
                category === cat ? 'bg-white text-[#064E3B] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value)}
            className="px-2.5 py-2 text-xs border border-slate-200 rounded-md bg-white capitalize"
          >
            {CATEGORIES.filter((c) => c !== 'all').map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#087A55] hover:bg-[#064E3B] text-white text-xs font-semibold cursor-pointer whitespace-nowrap">
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            {uploading ? 'Uploading...' : 'Upload Images'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              className="hidden"
              onChange={handleUpload}
            />
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center text-sm text-slate-500">
          No images in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map((item) => (
            <div key={item.id} className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
              <button
                type="button"
                onClick={() => setPreview(item)}
                className="aspect-[4/3] bg-slate-50 overflow-hidden cursor-zoom-in"
              >
                <SafeImage src={item.url} alt={item.altText || item.title} className="w-full h-full object-cover" />
              </button>
              <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-800 truncate">{item.title}</div>
                  <div className="text-[11px] text-slate-400 capitalize font-mono tabular-nums">
                    {item.category} · {Math.max(1, Math.round(item.sizeBytes / 1024))} KB
                  </div>
                </div>
                <div className="flex items-center justify-end gap-1 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.url)}
                    className="p-1.5 text-slate-500 hover:text-[#087A55] rounded hover:bg-slate-100"
                    title="Copy URL"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="p-1.5 text-slate-500 hover:text-red-600 rounded hover:bg-red-50"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {preview && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreview(null)}
        >
          <button
            type="button"
            onClick={() => setPreview(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={preview.url}
            alt={preview.title}
            className="max-w-full max-h-[82vh] object-contain rounded-md"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Media File"
        description={`Remove "${deleteTarget?.title}" from the Media Library?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
