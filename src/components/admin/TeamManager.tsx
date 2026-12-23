import React, { useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { MediaLibraryItem, TeamMemberItem } from '../../types/cms.ts';
import { SafeImage } from '../SafeImage.tsx';
import { AdminModal, ConfirmModal } from './AdminUi.tsx';
import { ImageUploadField } from './ImageUploadField.tsx';

interface TeamManagerProps {
  team: TeamMemberItem[];
  media: MediaLibraryItem[];
  onMediaUploaded: (item: MediaLibraryItem) => void;
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export const TeamManager: React.FC<TeamManagerProps> = ({
  team,
  media,
  onMediaUploaded,
  onRefresh,
  onToast,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TeamMemberItem | null>(null);
  const [form, setForm] = useState({
    fullName: '',
    designation: '',
    department: 'Operations',
    bio: '',
    photoUrl: '',
    email: '',
    phone: '',
    displayOrder: 0,
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TeamMemberItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({
      fullName: '',
      designation: '',
      department: 'Operations',
      bio: '',
      photoUrl: '',
      email: '',
      phone: '',
      displayOrder: team.length + 1,
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (m: TeamMemberItem) => {
    setEditing(m);
    setForm({
      fullName: m.fullName,
      designation: m.designation,
      department: m.department,
      bio: m.bio,
      photoUrl: m.photoUrl || '',
      email: m.email || '',
      phone: m.phone || '',
      displayOrder: m.displayOrder,
      isActive: m.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/admin/team/${editing.id}` : '/api/admin/team';
      const method = editing ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify({ ...form, displayOrder: Number(form.displayOrder) || 0 }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save team member.');
      await onRefresh();
      setModalOpen(false);
      onToast('success', editing ? 'Team member updated.' : 'Team member added.');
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
      const res = await authFetch(`/api/admin/team/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to remove team member.');
      await onRefresh();
      setDeleteTarget(null);
      onToast('success', 'Team member removed.');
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
          <h2 className="text-sm font-bold text-[#064E3B]">Team Members ({team.length})</h2>
          <p className="text-xs text-slate-500">Manage leadership profiles and key staff shown publicly.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#087A55] hover:bg-[#064E3B] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {team.map((member) => (
          <div
            key={member.id}
            className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col"
          >
            <div className="aspect-square bg-[#EBF2EE] overflow-hidden">
              <SafeImage
                src={member.photoUrl}
                alt={member.fullName}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="p-4 flex flex-col flex-1">
              <div className="text-xs text-[#C69B36] font-medium">{member.department}</div>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">{member.fullName}</h3>
              <p className="text-xs text-[#087A55] font-medium">{member.designation}</p>
              <p className="mt-2 text-xs text-slate-600 line-clamp-2 flex-1">{member.bio}</p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className={`text-xs font-medium ${member.isActive ? 'text-[#087A55]' : 'text-slate-400'}`}>
                  {member.isActive ? 'Active' : 'Inactive'}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(member)}
                    className="p-1.5 text-slate-500 hover:text-[#087A55] rounded-md hover:bg-slate-100"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(member)}
                    className="p-1.5 text-slate-500 hover:text-red-600 rounded-md hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AdminModal
        open={modalOpen}
        title={editing ? 'Edit Team Member' : 'Add Team Member'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Designation *</label>
              <input
                type="text"
                required
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
              <input
                type="text"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Display Order</label>
              <input
                type="number"
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <ImageUploadField
            label="Profile Photo"
            value={form.photoUrl}
            category="team"
            mediaLibrary={media}
            onUploaded={onMediaUploaded}
            onChange={(url) => setForm({ ...form, photoUrl: url })}
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Short Biography</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active on website
          </label>

          <div className="pt-4 border-t border-slate-200 flex justify-end gap-2.5">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm border border-slate-200 rounded-md">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-semibold text-white bg-[#087A55] hover:bg-[#064E3B] rounded-md">
              {saving ? 'Saving...' : 'Save Member'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Remove Team Member"
        description={`Remove "${deleteTarget?.fullName}" from the DCTC team directory?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
