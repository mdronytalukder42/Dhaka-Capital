import React, { useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { MediaLibraryItem, ServiceItem } from '../../types/cms.ts';
import { SafeImage } from '../SafeImage.tsx';
import { ServiceIcon } from '../ServiceIcon.tsx';
import { AdminModal, ConfirmModal } from './AdminUi.tsx';
import { ImageUploadField } from './ImageUploadField.tsx';

interface ServicesManagerProps {
  services: ServiceItem[];
  media: MediaLibraryItem[];
  onMediaUploaded: (item: MediaLibraryItem) => void;
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

const ICON_OPTIONS = ['Wind', 'Flame', 'ThermometerSnowflake', 'Layers', 'Droplets', 'Users', 'Wrench', 'ShieldCheck', 'Building2'];

export const ServicesManager: React.FC<ServicesManagerProps> = ({
  services,
  media,
  onMediaUploaded,
  onRefresh,
  onToast,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [form, setForm] = useState({
    title: '',
    iconName: 'Wrench',
    imageUrl: '',
    shortDescription: '',
    detailedDescription: '',
    capabilitiesText: '',
    displayOrder: 0,
    isPublished: true,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({
      title: '',
      iconName: 'Wrench',
      imageUrl: '',
      shortDescription: '',
      detailedDescription: '',
      capabilitiesText: '',
      displayOrder: services.length + 1,
      isPublished: true,
    });
    setModalOpen(true);
  };

  const openEdit = (s: ServiceItem) => {
    setEditing(s);
    setForm({
      title: s.title,
      iconName: s.iconName || 'Wrench',
      imageUrl: s.imageUrl || '',
      shortDescription: s.shortDescription,
      detailedDescription: s.detailedDescription,
      capabilitiesText: (s.capabilities || []).join('\n'),
      displayOrder: s.displayOrder,
      isPublished: s.isPublished,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const capabilities = form.capabilitiesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const url = editing ? `/api/admin/services/${editing.id}` : '/api/admin/services';
      const method = editing ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify({
          title: form.title,
          iconName: form.iconName,
          imageUrl: form.imageUrl,
          shortDescription: form.shortDescription,
          detailedDescription: form.detailedDescription,
          capabilities,
          galleryImages: editing?.galleryImages || [],
          displayOrder: Number(form.displayOrder) || 0,
          isPublished: form.isPublished,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save service.');
      await onRefresh();
      setModalOpen(false);
      onToast('success', editing ? 'Service updated.' : 'Service added.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await authFetch(`/api/admin/services/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete service.');
      await onRefresh();
      setDeleteTarget(null);
      onToast('success', 'Service deleted.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-4">
        <div>
          <h2 className="text-sm font-bold text-[#064E3B]">Services ({services.length})</h2>
          <p className="text-xs text-slate-500">Add, reorder, publish, or update DCTC service offerings.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#087A55] hover:bg-[#064E3B] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Service
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-500">
                <th className="py-3 px-4 font-medium">Order</th>
                <th className="py-3 px-4 font-medium">Service</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {services.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums">
                    {s.displayOrder}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-9 rounded border border-slate-200 overflow-hidden bg-slate-50 shrink-0">
                        <SafeImage src={s.imageUrl} alt={s.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                          <ServiceIcon name={s.iconName} className="w-3.5 h-3.5 text-[#087A55]" />
                          <span className="truncate">{s.title}</span>
                        </div>
                        <p className="text-xs text-slate-500 truncate max-w-md">{s.shortDescription}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs font-medium">
                    <span className={s.isPublished ? 'text-[#087A55]' : 'text-slate-400'}>
                      {s.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      className="p-1.5 text-slate-500 hover:text-[#087A55] rounded-md hover:bg-slate-100 mr-1"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(s)}
                      className="p-1.5 text-slate-500 hover:text-red-600 rounded-md hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AdminModal
        open={modalOpen}
        title={editing ? 'Edit Service' : 'Add Service'}
        onClose={() => setModalOpen(false)}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Service Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Icon</label>
              <select
                value={form.iconName}
                onChange={(e) => setForm({ ...form, iconName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md bg-white"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          <ImageUploadField
            label="Service Image"
            value={form.imageUrl}
            category="service"
            mediaLibrary={media}
            onUploaded={onMediaUploaded}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Short Description</label>
            <textarea
              rows={2}
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Description</label>
            <textarea
              rows={3}
              value={form.detailedDescription}
              onChange={(e) => setForm({ ...form, detailedDescription: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Capabilities (one per line)
            </label>
            <textarea
              rows={4}
              value={form.capabilitiesText}
              onChange={(e) => setForm({ ...form, capabilitiesText: e.target.value })}
              placeholder="GI ductwork erection&#10;Thermal insulation wrapping"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
            />
          </div>

          <div className="flex items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              Published
            </label>
            <div className="inline-flex items-center gap-2 text-sm text-slate-700">
              <span>Order:</span>
              <input
                type="number"
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                className="w-20 px-2.5 py-1 text-sm border border-slate-200 rounded-md font-mono"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end gap-2.5">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm border border-slate-200 rounded-md">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-semibold text-white bg-[#087A55] hover:bg-[#064E3B] rounded-md">
              {saving ? 'Saving...' : 'Save Service'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Service"
        description={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
