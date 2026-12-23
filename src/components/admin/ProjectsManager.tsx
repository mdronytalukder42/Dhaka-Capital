import React, { useMemo, useState } from 'react';
import { Edit2, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { ClientItem, MediaLibraryItem, ProjectItem } from '../../types/cms.ts';
import { SafeImage } from '../SafeImage.tsx';
import { AdminModal, ConfirmModal } from './AdminUi.tsx';
import { ImageUploadField } from './ImageUploadField.tsx';

interface ProjectsManagerProps {
  projects: ProjectItem[];
  clients: ClientItem[];
  media: MediaLibraryItem[];
  onMediaUploaded: (item: MediaLibraryItem) => void;
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

const emptyForm = () => ({
  name: '',
  clientId: '' as string,
  clientName: '',
  location: 'Doha, Qatar',
  category: 'completed',
  status: 'published',
  sector: 'Commercial',
  serviceType: 'HVAC Ducting Installation',
  shortDescription: '',
  description: '',
  scopeDetails: '',
  startDate: '',
  completionDate: '',
  coverImage: '',
  galleryImages: [] as string[],
  isFeatured: false,
  displayOrder: 0,
});

export const ProjectsManager: React.FC<ProjectsManagerProps> = ({
  projects,
  clients,
  media,
  onMediaUploaded,
  onRefresh,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.serviceType.toLowerCase().includes(q)
      );
    });
  }, [projects, search, categoryFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm(), displayOrder: projects.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (p: ProjectItem) => {
    setEditing(p);
    setForm({
      name: p.name,
      clientId: p.clientId ? String(p.clientId) : '',
      clientName: p.clientName,
      location: p.location,
      category: p.category,
      status: p.status,
      sector: p.sector,
      serviceType: p.serviceType,
      shortDescription: p.shortDescription,
      description: p.description,
      scopeDetails: p.scopeDetails,
      startDate: p.startDate || '',
      completionDate: p.completionDate || '',
      coverImage: p.coverImage || '',
      galleryImages: p.galleryImages || [],
      isFeatured: p.isFeatured,
      displayOrder: p.displayOrder,
    });
    setModalOpen(true);
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setGalleryUploading(true);
    try {
      const added: string[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('category', 'project');
        fd.append('title', file.name.replace(/\.[^.]+$/, ''));
        const res = await authFetch('/api/admin/media/upload', { method: 'POST', body: fd });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to upload image.');
        added.push(json.item.url);
        onMediaUploaded(json.item);
      }
      setForm((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, ...added],
      }));
      onToast('success', `Uploaded ${added.length} gallery image(s).`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Gallery upload failed.');
    } finally {
      setGalleryUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      onToast('error', 'Project name is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        clientId: form.clientId ? Number(form.clientId) : null,
        displayOrder: Number(form.displayOrder) || 0,
      };
      const url = editing ? `/api/admin/projects/${editing.id}` : '/api/admin/projects';
      const method = editing ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save project.');
      await onRefresh();
      setModalOpen(false);
      onToast('success', editing ? 'Project updated.' : 'Project created.');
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
      const res = await authFetch(`/api/admin/projects/${deleteTarget.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete project.');
      await onRefresh();
      setDeleteTarget(null);
      onToast('success', 'Project deleted.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg p-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#087A55]/30 focus:border-[#087A55]"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-md bg-white"
          >
            <option value="all">All Categories</option>
            <option value="completed">Completed</option>
            <option value="ongoing">Ongoing</option>
            <option value="upcoming">Upcoming</option>
          </select>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#087A55] hover:bg-[#064E3B] text-white text-sm font-semibold whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Project
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-semibold text-slate-800">No projects match your filter</p>
            <p className="text-xs text-slate-500 mt-1">Create a project to showcase it on the public portfolio.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-500">
                  <th className="py-3 px-4 font-medium">Project</th>
                  <th className="py-3 px-4 font-medium">Client</th>
                  <th className="py-3 px-4 font-medium">Category</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Featured</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((project) => (
                  <tr key={project.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-9 rounded border border-slate-200 overflow-hidden shrink-0 bg-slate-50">
                          <SafeImage src={project.coverImage} alt={project.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 truncate max-w-[220px]">
                            {project.name}
                          </div>
                          <div className="text-xs text-slate-500 truncate max-w-[220px]">
                            {project.serviceType} · {project.location}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 max-w-[180px] truncate">
                      {project.clientName || '—'}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 capitalize">{project.category}</td>
                    <td className="py-3 px-4 text-xs font-medium capitalize text-[#087A55]">
                      {project.status}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {project.isFeatured ? 'Yes' : 'No'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(project)}
                        className="p-1.5 text-slate-500 hover:text-[#087A55] rounded-md hover:bg-slate-100 mr-1"
                        aria-label={`Edit ${project.name}`}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(project)}
                        className="p-1.5 text-slate-500 hover:text-red-600 rounded-md hover:bg-red-50"
                        aria-label={`Delete ${project.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal
        open={modalOpen}
        title={editing ? 'Edit Project' : 'Create New Project'}
        onClose={() => setModalOpen(false)}
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Project Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Assign Client</label>
              <select
                value={form.clientId}
                onChange={(e) => {
                  const val = e.target.value;
                  const match = clients.find((c) => String(c.id) === val);
                  setForm({
                    ...form,
                    clientId: val,
                    clientName: match ? match.name : form.clientName,
                  });
                }}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md bg-white"
              >
                <option value="">— Custom / Unassigned —</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Client Display Name</label>
              <input
                type="text"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md bg-white"
              >
                <option value="completed">Completed</option>
                <option value="ongoing">Ongoing</option>
                <option value="upcoming">Upcoming</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Publish Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md bg-white"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Service Type</label>
              <input
                type="text"
                value={form.serviceType}
                onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Sector</label>
              <input
                type="text"
                value={form.sector}
                onChange={(e) => setForm({ ...form, sector: e.target.value })}
                placeholder="Commercial / Residential / Industrial"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
                <input
                  type="text"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  placeholder="2025-05"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Completion</label>
                <input
                  type="text"
                  value={form.completionDate}
                  onChange={(e) => setForm({ ...form, completionDate: e.target.value })}
                  placeholder="2025-09"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md font-mono"
                />
              </div>
            </div>
          </div>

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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Scope Details</label>
            <textarea
              rows={2}
              value={form.scopeDetails}
              onChange={(e) => setForm({ ...form, scopeDetails: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
            />
          </div>

          <ImageUploadField
            label="Cover Image"
            value={form.coverImage}
            category="project"
            mediaLibrary={media}
            onUploaded={onMediaUploaded}
            onChange={(url) => setForm({ ...form, coverImage: url })}
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Project Gallery Images</label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-[#087A55]/30 bg-[#F4F8F6] text-xs font-semibold text-[#064E3B] cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {galleryUploading ? 'Uploading...' : 'Upload Multiple'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  className="hidden"
                  onChange={handleGalleryUpload}
                />
              </label>
            </div>
            {form.galleryImages.length > 0 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {form.galleryImages.map((url, idx) => (
                  <div key={`${url}-${idx}`} className="relative group aspect-square rounded overflow-hidden border border-slate-200">
                    <SafeImage src={url} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          galleryImages: prev.galleryImages.filter((_, i) => i !== idx),
                        }))
                      }
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center"
                      aria-label="Remove gallery image"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="rounded border-slate-300 text-[#087A55]"
              />
              Feature on Homepage
            </label>
            <div className="inline-flex items-center gap-2 text-sm text-slate-700">
              <span>Display Order:</span>
              <input
                type="number"
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                className="w-20 px-2.5 py-1 text-sm border border-slate-200 rounded-md font-mono"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#087A55] hover:bg-[#064E3B] disabled:opacity-60 rounded-md"
            >
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name}"? This will remove it from the public website.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
