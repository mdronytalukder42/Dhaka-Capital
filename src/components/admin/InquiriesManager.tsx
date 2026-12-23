import React, { useMemo, useState } from 'react';
import { Mail, Search, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { ContactInquiryItem } from '../../types/cms.ts';
import { ConfirmModal } from './AdminUi.tsx';

interface InquiriesManagerProps {
  inquiries: ContactInquiryItem[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export const InquiriesManager: React.FC<InquiriesManagerProps> = ({
  inquiries,
  onRefresh,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<ContactInquiryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((i) => {
      if (statusFilter !== 'all' && i.status !== statusFilter) return false;
      if (!q) return true;
      return (
        i.name.toLowerCase().includes(q) ||
        i.subject.toLowerCase().includes(q) ||
        i.email.toLowerCase().includes(q) ||
        (i.company || '').toLowerCase().includes(q)
      );
    });
  }, [inquiries, search, statusFilter]);

  const handleStatusChange = async (inq: ContactInquiryItem, nextStatus: string) => {
    try {
      const res = await authFetch(`/api/admin/inquiries/${inq.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus, notes: inq.notes || '' }),
      });
      if (!res.ok) throw new Error('Failed to update status.');
      await onRefresh();
      onToast('success', 'Inquiry status updated.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await authFetch(`/api/admin/inquiries/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete inquiry.');
      await onRefresh();
      setDeleteTarget(null);
      onToast('success', 'Inquiry deleted.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 bg-white border border-slate-200 rounded-lg p-4">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inquiries..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-md"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-200 rounded-md bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="read">Read</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
          <p className="text-sm font-semibold text-slate-800">No inquiries received yet</p>
          <p className="text-xs text-slate-500 mt-1">Messages submitted through the Contact page will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((inq) => (
            <div key={inq.id} className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#064E3B]">{inq.name}</span>
                    {inq.company && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{inq.company}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {inq.createdAt ? new Date(inq.createdAt).toLocaleDateString() : ''}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{inq.subject}</h3>
                  <div className="text-xs text-slate-600 flex flex-wrap gap-3">
                    <span>{inq.email}</span>
                    {inq.phone && <span className="font-mono tabular-nums">{inq.phone}</span>}
                  </div>
                  <p className="mt-2.5 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {inq.message}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={`mailto:${inq.email}?subject=${encodeURIComponent(`Re: ${inq.subject}`)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#087A55]/30 bg-[#F4F8F6] text-xs font-semibold text-[#064E3B]"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Reply
                  </a>
                  <select
                    value={inq.status}
                    onChange={(e) => handleStatusChange(inq, e.target.value)}
                    className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-md bg-white"
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(inq)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Inquiry"
        description={`Delete inquiry "${deleteTarget?.subject}" from ${deleteTarget?.name}?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
