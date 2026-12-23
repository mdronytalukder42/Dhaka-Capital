import React, { useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { TestimonialItem } from '../../types/cms.ts';
import { AdminModal, ConfirmModal } from './AdminUi.tsx';

interface TestimonialsManagerProps {
  testimonials: TestimonialItem[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export const TestimonialsManager: React.FC<TestimonialsManagerProps> = ({
  testimonials,
  onRefresh,
  onToast,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TestimonialItem | null>(null);
  const [form, setForm] = useState({
    authorName: '',
    authorRole: '',
    companyName: '',
    quote: '',
    rating: 5,
    isPublished: true,
    displayOrder: 0,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TestimonialItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({ authorName: '', authorRole: '', companyName: '', quote: '', rating: 5, isPublished: true, displayOrder: testimonials.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (t: TestimonialItem) => {
    setEditing(t);
    setForm({
      authorName: t.authorName,
      authorRole: t.authorRole,
      companyName: t.companyName,
      quote: t.quote,
      rating: t.rating,
      isPublished: t.isPublished,
      displayOrder: t.displayOrder,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/admin/testimonials/${editing.id}` : '/api/admin/testimonials';
      const method = editing ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify({ ...form, rating: Number(form.rating) || 5, displayOrder: Number(form.displayOrder) || 0 }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save testimonial.');
      await onRefresh();
      setModalOpen(false);
      onToast('success', editing ? 'Testimonial updated.' : 'Testimonial added.');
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
      const res = await authFetch(`/api/admin/testimonials/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete testimonial.');
      await onRefresh();
      setDeleteTarget(null);
      onToast('success', 'Testimonial removed.');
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
          <h2 className="text-sm font-bold text-[#064E3B]">Testimonials ({testimonials.length})</h2>
          <p className="text-xs text-slate-500">Add verified client feedback. Public homepage hides this section when empty.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#087A55] hover:bg-[#064E3B] text-white text-sm font-semibold">
          <Plus className="w-4 h-4" />
          Add Testimonial
        </button>
      </div>

      {testimonials.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-lg p-12 text-center">
          <p className="text-sm font-semibold text-slate-800">No testimonials added yet</p>
          <p className="mt-1 text-xs text-slate-500">
            We intentionally leave testimonials empty rather than inventing quotes. Add real client endorsements here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testimonials.map((t) => (
            <div key={t.id} className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between">
              <p className="text-sm text-slate-700 leading-relaxed">“{t.quote}”</p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="text-xs">
                  <div className="font-semibold text-slate-900">{t.authorName}</div>
                  <div className="text-slate-500">{[t.authorRole, t.companyName].filter(Boolean).join(' · ')}</div>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => openEdit(t)} className="p-1.5 text-slate-500 hover:text-[#087A55]"><Edit2 className="w-4 h-4" /></button>
                  <button type="button" onClick={() => setDeleteTarget(t)} className="p-1.5 text-slate-500 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal open={modalOpen} title={editing ? 'Edit Testimonial' : 'Add Verified Testimonial'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Author Name *</label>
              <input type="text" required value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Role / Title</label>
              <input type="text" value={form.authorRole} onChange={(e) => setForm({ ...form, authorRole: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name</label>
            <input type="text" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Quote *</label>
            <textarea rows={4} required value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
            Published
          </label>
          <div className="pt-4 border-t border-slate-200 flex justify-end gap-2.5">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm border border-slate-200 rounded-md">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-semibold text-white bg-[#087A55] hover:bg-[#064E3B] rounded-md">{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal open={Boolean(deleteTarget)} title="Delete Testimonial" description={`Delete feedback from "${deleteTarget?.authorName}"?`} busy={deleting} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
};
