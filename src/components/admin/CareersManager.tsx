import React, { useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { JobPostItem } from '../../types/cms.ts';
import { AdminModal, ConfirmModal } from './AdminUi.tsx';

interface CareersManagerProps {
  jobs: JobPostItem[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export const CareersManager: React.FC<CareersManagerProps> = ({ jobs, onRefresh, onToast }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<JobPostItem | null>(null);
  const [form, setForm] = useState({
    title: '',
    department: 'MEP Operations',
    location: 'Doha, Qatar',
    employmentType: 'Full-time',
    description: '',
    requirements: '',
    isActive: true,
    displayOrder: 0,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<JobPostItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', department: 'MEP Operations', location: 'Doha, Qatar', employmentType: 'Full-time', description: '', requirements: '', isActive: true, displayOrder: jobs.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (j: JobPostItem) => {
    setEditing(j);
    setForm({
      title: j.title,
      department: j.department,
      location: j.location,
      employmentType: j.employmentType,
      description: j.description,
      requirements: j.requirements,
      isActive: j.isActive,
      displayOrder: j.displayOrder,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/admin/jobs/${editing.id}` : '/api/admin/jobs';
      const method = editing ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify({ ...form, displayOrder: Number(form.displayOrder) || 0 }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save job opening.');
      await onRefresh();
      setModalOpen(false);
      onToast('success', editing ? 'Job opening updated.' : 'Job opening created.');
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
      const res = await authFetch(`/api/admin/jobs/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete job opening.');
      await onRefresh();
      setDeleteTarget(null);
      onToast('success', 'Job opening deleted.');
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
          <h2 className="text-sm font-bold text-[#064E3B]">Job Openings ({jobs.length})</h2>
          <p className="text-xs text-slate-500">Create and publish recruitment roles visible on the Careers page.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#087A55] hover:bg-[#064E3B] text-white text-sm font-semibold">
          <Plus className="w-4 h-4" />
          Add Job Opening
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {jobs.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">No job openings posted yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-500">
                  <th className="py-3 px-4 font-medium">Position</th>
                  <th className="py-3 px-4 font-medium">Department</th>
                  <th className="py-3 px-4 font-medium">Type</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-900">{job.title}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{job.department}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{job.employmentType} · {job.location}</td>
                    <td className="py-3 px-4 text-xs font-medium">
                      <span className={job.isActive ? 'text-[#087A55]' : 'text-slate-400'}>
                        {job.isActive ? 'Open' : 'Closed'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button type="button" onClick={() => openEdit(job)} className="p-1.5 text-slate-500 hover:text-[#087A55] mr-1"><Edit2 className="w-4 h-4" /></button>
                      <button type="button" onClick={() => setDeleteTarget(job)} className="p-1.5 text-slate-500 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal open={modalOpen} title={editing ? 'Edit Job Opening' : 'Add Job Opening'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title *</label>
              <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Department *</label>
              <input type="text" required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
              <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Employment Type</label>
              <select value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md bg-white">
                <option value="Full-time">Full-time</option>
                <option value="Contract">Contract</option>
                <option value="Project-based">Project-based</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Display Order</label>
              <input type="number" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md font-mono" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Job Description *</label>
            <textarea rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Requirements</label>
            <textarea rows={3} value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Open &amp; visible on Careers page
          </label>
          <div className="pt-4 border-t border-slate-200 flex justify-end gap-2.5">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm border border-slate-200 rounded-md">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-semibold text-white bg-[#087A55] hover:bg-[#064E3B] rounded-md">{saving ? 'Saving...' : 'Save Job'}</button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal open={Boolean(deleteTarget)} title="Delete Job Opening" description={`Delete "${deleteTarget?.title}"? Existing applications will be preserved.`} busy={deleting} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
};
