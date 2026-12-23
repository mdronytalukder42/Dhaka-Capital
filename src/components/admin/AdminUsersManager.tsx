import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { AdminUserItem } from '../../types/cms.ts';
import { AdminModal, ConfirmModal } from './AdminUi.tsx';

interface AdminUsersManagerProps {
  currentAdmin: AdminUserItem;
  users: AdminUserItem[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export const AdminUsersManager: React.FC<AdminUsersManagerProps> = ({
  currentAdmin,
  users,
  onRefresh,
  onToast,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ email: '', name: '', role: 'admin' });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminUserItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to add admin user.');
      await onRefresh();
      setModalOpen(false);
      setForm({ email: '', name: '', role: 'admin' });
      onToast('success', 'Authorized admin user added.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (u: AdminUserItem) => {
    try {
      const res = await authFetch(`/api/admin/users/${u.id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: !u.isActive }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update user.');
      await onRefresh();
      onToast('success', 'User status updated.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await authFetch(`/api/admin/users/${deleteTarget.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete user.');
      await onRefresh();
      setDeleteTarget(null);
      onToast('success', 'Admin user removed.');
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
          <h2 className="text-sm font-bold text-[#064E3B]">Admin Users ({users.length})</h2>
          <p className="text-xs text-slate-500">Authorize Google accounts allowed to sign in to the DCTC Admin Dashboard.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#087A55] hover:bg-[#064E3B] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Admin User
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-500">
                <th className="py-3 px-4 font-medium">Name</th>
                <th className="py-3 px-4 font-medium">Email</th>
                <th className="py-3 px-4 font-medium">Role</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const isSelf = u.id === currentAdmin.id;
                return (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {u.name} {isSelf && <span className="text-xs font-normal text-slate-500">(you)</span>}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{u.email}</td>
                    <td className="py-3 px-4 text-xs text-slate-700 capitalize">{u.role.replace('_', ' ')}</td>
                    <td className="py-3 px-4 text-xs">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => handleToggleActive(u)}
                        className={`font-semibold disabled:opacity-60 ${u.isActive ? 'text-[#087A55]' : 'text-slate-400'}`}
                      >
                        {u.isActive ? 'Active' : 'Suspended'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(u)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <AdminModal open={modalOpen} title="Authorize Admin User" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Google Account Email *</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@gmail.com" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md bg-white">
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
          <div className="pt-4 border-t border-slate-200 flex justify-end gap-2.5">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm border border-slate-200 rounded-md">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-semibold text-white bg-[#087A55] hover:bg-[#064E3B] rounded-md">{saving ? 'Saving...' : 'Authorize User'}</button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal open={Boolean(deleteTarget)} title="Remove Admin Access" description={`Remove "${deleteTarget?.email}" from the admin dashboard?`} busy={deleting} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
};
