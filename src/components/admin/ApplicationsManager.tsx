import React, { useMemo, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { JobApplicationItem } from '../../types/cms.ts';
import { ConfirmModal } from './AdminUi.tsx';

interface ApplicationsManagerProps {
  applications: JobApplicationItem[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export const ApplicationsManager: React.FC<ApplicationsManagerProps> = ({
  applications,
  onRefresh,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<JobApplicationItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.applicantName.toLowerCase().includes(q) ||
        a.positionApplied.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q)
      );
    });
  }, [applications, search, statusFilter]);

  const handleStatusChange = async (app: JobApplicationItem, nextStatus: string) => {
    try {
      const res = await authFetch(`/api/admin/applications/${app.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus, notes: app.notes || '' }),
      });
      if (!res.ok) throw new Error('Failed to update application status.');
      await onRefresh();
      onToast('success', 'Application status updated.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDownloadCv = async (app: JobApplicationItem) => {
    if (!app.cvUrl) return;
    try {
      const res = await authFetch(app.cvUrl);
      if (!res.ok) throw new Error('Unable to download CV.');
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = app.cvFilename || `${app.applicantName}-CV.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objUrl);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Download failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await authFetch(`/api/admin/applications/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete application.');
      await onRefresh();
      setDeleteTarget(null);
      onToast('success', 'Application deleted.');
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
            placeholder="Search applicants..."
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
          <option value="reviewed">Reviewed</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
          <p className="text-sm font-semibold text-slate-800">No job applications yet</p>
          <p className="text-xs text-slate-500 mt-1">Applications submitted on the public Careers page will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => (
            <div key={app.id} className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#087A55]">{app.positionApplied}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : ''}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{app.applicantName}</h3>
                  <div className="text-xs text-slate-600 flex flex-wrap gap-3">
                    <span>{app.email}</span>
                    <span className="font-mono tabular-nums">{app.phone}</span>
                  </div>
                  {app.coverMessage && (
                    <p className="mt-2 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {app.coverMessage}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {app.cvUrl && (
                    <button
                      type="button"
                      onClick={() => handleDownloadCv(app)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#087A55]/30 bg-[#F4F8F6] text-xs font-semibold text-[#064E3B] hover:bg-[#087A55]/10"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download CV
                    </button>
                  )}
                  <select
                    value={app.status}
                    onChange={(e) => handleStatusChange(app, e.target.value)}
                    className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-md bg-white"
                  >
                    <option value="new">New</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(app)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50"
                    aria-label={`Delete application from ${app.applicantName}`}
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
        title="Delete Application"
        description={`Delete the job application from "${deleteTarget?.applicantName}" and its uploaded CV?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
