import React, { useState } from 'react';
import { Building2, Edit2, Plus, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { ClientItem, MediaLibraryItem } from '../../types/cms.ts';
import { SafeImage } from '../SafeImage.tsx';
import { AdminModal, ConfirmModal } from './AdminUi.tsx';
import { ImageUploadField } from './ImageUploadField.tsx';

interface ClientsManagerProps {
  clients: ClientItem[];
  media: MediaLibraryItem[];
  onMediaUploaded: (item: MediaLibraryItem) => void;
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export const ClientsManager: React.FC<ClientsManagerProps> = ({
  clients,
  media,
  onMediaUploaded,
  onRefresh,
  onToast,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClientItem | null>(null);
  const [form, setForm] = useState({
    name: '',
    logoUrl: '',
    description: '',
    website: '',
    displayOrder: 0,
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ClientItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      logoUrl: '',
      description: '',
      website: '',
      displayOrder: clients.length + 1,
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (c: ClientItem) => {
    setEditing(c);
    setForm({
      name: c.name,
      logoUrl: c.logoUrl || '',
      description: c.description || '',
      website: c.website || '',
      displayOrder: c.displayOrder,
      isActive: c.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/admin/clients/${editing.id}` : '/api/admin/clients';
      const method = editing ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify({ ...form, displayOrder: Number(form.displayOrder) || 0 }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save client.');
      await onRefresh();
      setModalOpen(false);
      onToast('success', editing ? 'Client updated.' : 'Client added.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (c: ClientItem) => {
    try {
      const res = await authFetch(`/api/admin/clients/${c.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: c.name,
          logoUrl: c.logoUrl || '',
          description: c.description || '',
          website: c.website || '',
          displayOrder: c.displayOrder,
          isActive: !c.isActive,
        }),
      });
      if (!res.ok) throw new Error('Failed to toggle client status.');
      await onRefresh();
      onToast('success', `${c.name} is now ${!c.isActive ? 'active' : 'hidden'}.`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await authFetch(`/api/admin/clients/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete client.');
      await onRefresh();
      setDeleteTarget(null);
      onToast('success', 'Client removed.');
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
          <h2 className="text-sm font-bold text-[#064E3B]">Clients &amp; Partners ({clients.length})</h2>
          <p className="text-xs text-slate-500">Manage partner logos displayed on the public site.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#087A55] hover:bg-[#064E3B] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Client
        </button>
      </div>

      {clients.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center text-sm text-slate-500">
          No clients added yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map((client) => (
            <div
              key={client.id}
              className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="h-20 rounded-md bg-[#F4F8F6] border border-slate-200 flex items-center justify-center p-3 mb-4">
                  {client.logoUrl ? (
                    <SafeImage
                      src={client.logoUrl}
                      alt={client.name}
                      className="max-h-14 max-w-full object-contain"
                      containerClassName="h-14 w-full"
                    />
                  ) : (
                    <Building2 className="w-7 h-7 text-slate-400" />
                  )}
                </div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{client.name}</h3>
                  <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                    #{client.displayOrder}
                  </span>
                </div>
                {client.description && (
                  <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">{client.description}</p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleToggleActive(client)}
                  className={`text-xs font-semibold ${
                    client.isActive ? 'text-[#087A55]' : 'text-slate-400'
                  }`}
                >
                  {client.isActive ? 'Active' : 'Hidden'}
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(client)}
                    className="p-1.5 text-slate-500 hover:text-[#087A55] rounded-md hover:bg-slate-100"
                    aria-label={`Edit ${client.name}`}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(client)}
                    className="p-1.5 text-slate-500 hover:text-red-600 rounded-md hover:bg-red-50"
                    aria-label={`Delete ${client.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={modalOpen}
        title={editing ? 'Edit Client' : 'Add Client'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Client Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
            />
          </div>
          <ImageUploadField
            label="Client Logo"
            value={form.logoUrl}
            category="client"
            mediaLibrary={media}
            onUploaded={onMediaUploaded}
            onChange={(url) => setForm({ ...form, logoUrl: url })}
          />
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Website URL (Optional)</label>
            <input
              type="url"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
            />
          </div>
          <div className="flex items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              Visible on public website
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
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm font-medium border border-slate-200 rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#087A55] hover:bg-[#064E3B] rounded-md"
            >
              {saving ? 'Saving...' : 'Save Client'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Client"
        description={`Delete "${deleteTarget?.name}" from the client directory? Linked projects will keep their client display name.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
