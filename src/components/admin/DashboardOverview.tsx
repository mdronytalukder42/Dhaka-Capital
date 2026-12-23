import React from 'react';
import {
  Briefcase,
  FolderKanban,
  Handshake,
  Mail,
  Plus,
  Settings,
  Users,
  Wrench,
} from 'lucide-react';
import type { DashboardOverviewData } from '../../types/cms.ts';

interface DashboardOverviewProps {
  overview: DashboardOverviewData | null;
  loading: boolean;
  onNavigateTab: (tab: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  overview,
  loading,
  onNavigateTab,
}) => {
  if (loading && !overview) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 bg-white border border-slate-200 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const counts = overview?.counts ?? {
    totalProjects: 0,
    completedProjects: 0,
    ongoingProjects: 0,
    upcomingProjects: 0,
    totalClients: 0,
    totalServices: 0,
    totalTeam: 0,
    newInquiries: 0,
    totalInquiries: 0,
    newApplications: 0,
    totalApplications: 0,
    activeJobs: 0,
  };

  const cards = [
    { label: 'Total Projects', value: counts.totalProjects, tab: 'projects', icon: FolderKanban },
    { label: 'Completed Projects', value: counts.completedProjects, tab: 'projects', icon: FolderKanban },
    { label: 'Ongoing Projects', value: counts.ongoingProjects, tab: 'projects', icon: FolderKanban },
    { label: 'Total Clients', value: counts.totalClients, tab: 'clients', icon: Handshake },
    { label: 'Total Services', value: counts.totalServices, tab: 'services', icon: Wrench },
    { label: 'Total Team Members', value: counts.totalTeam, tab: 'team', icon: Users },
    { label: 'New Inquiries', value: counts.newInquiries, tab: 'inquiries', icon: Mail, highlight: counts.newInquiries > 0 },
    { label: 'New Job Applications', value: counts.newApplications, tab: 'applications', icon: Briefcase, highlight: counts.newApplications > 0 },
  ];

  const totalForBar = Math.max(counts.totalProjects, 1);

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg px-5 py-4">
        <div>
          <h2 className="text-base font-bold text-[#064E3B]">Quick Actions</h2>
          <p className="text-xs text-slate-500">Jump directly into managing DCTC content.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('projects')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#087A55] hover:bg-[#064E3B] text-white text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Manage Projects
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('clients')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Client
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('services')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Edit Services
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('settings')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            Website Settings
          </button>
        </div>
      </div>

      {/* 8 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateTab(card.tab)}
              className="text-left bg-white border border-slate-200 hover:border-[#087A55]/45 rounded-lg p-5 transition-colors"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-medium text-slate-500">{card.label}</span>
                <Icon className="w-4 h-4 text-[#087A55]" strokeWidth={1.75} />
              </div>
              <div
                className={`text-2xl font-bold font-mono tabular-nums ${
                  card.highlight ? 'text-[#C69B36]' : 'text-[#064E3B]'
                }`}
              >
                {card.value}
              </div>
            </button>
          );
        })}
      </div>

      {/* Project Status Overview + Recent Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5">
          <h3 className="text-sm font-bold text-[#064E3B] mb-4">Project Status Overview</h3>
          <div className="space-y-4">
            {[
              { label: 'Completed', value: counts.completedProjects, color: 'bg-[#087A55]' },
              { label: 'Ongoing', value: counts.ongoingProjects, color: 'bg-[#C69B36]' },
              { label: 'Upcoming', value: counts.upcomingProjects, color: 'bg-[#064E3B]/50' },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-700">{row.label}</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {row.value}
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${row.color} rounded-full transition-all`}
                    style={{ width: `${Math.round((row.value / totalForBar) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
            <span>Active job openings</span>
            <span className="font-mono font-semibold text-slate-800 tabular-nums">
              {counts.activeJobs}
            </span>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-5 overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#064E3B]">Recent Projects</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('projects')}
              className="text-xs font-semibold text-[#087A55] hover:text-[#064E3B]"
            >
              View All
            </button>
          </div>
          {!overview?.recentProjects?.length ? (
            <p className="text-sm text-slate-500 py-8 text-center">No projects added yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                    <th className="py-2 pr-4 font-medium">Project</th>
                    <th className="py-2 pr-4 font-medium">Client</th>
                    <th className="py-2 pr-4 font-medium">Category</th>
                    <th className="py-2 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {overview.recentProjects.map((project) => (
                    <tr key={project.id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-4 font-medium text-slate-900 truncate max-w-[200px]">
                        {project.name}
                      </td>
                      <td className="py-2.5 pr-4 text-xs text-slate-600 truncate max-w-[160px]">
                        {project.clientName || '—'}
                      </td>
                      <td className="py-2.5 pr-4 text-xs text-slate-700 capitalize">
                        {project.category}
                      </td>
                      <td className="py-2.5 text-xs font-medium text-right capitalize text-[#087A55]">
                        {project.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Recent Inquiries & Job Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#064E3B]">Recent Contact Inquiries</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('inquiries')}
              className="text-xs font-semibold text-[#087A55] hover:text-[#064E3B]"
            >
              Open Inbox
            </button>
          </div>
          {!overview?.recentInquiries?.length ? (
            <p className="text-sm text-slate-500 py-8 text-center">No inquiries received yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {overview.recentInquiries.map((inq) => (
                <li key={inq.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{inq.subject}</div>
                    <div className="text-xs text-slate-500 truncate">
                      {inq.name} · {inq.email}
                    </div>
                  </div>
                  <span className="text-xs font-medium capitalize text-[#087A55] shrink-0">
                    {inq.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#064E3B]">Recent Job Applications</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('applications')}
              className="text-xs font-semibold text-[#087A55] hover:text-[#064E3B]"
            >
              View All
            </button>
          </div>
          {!overview?.recentApplications?.length ? (
            <p className="text-sm text-slate-500 py-8 text-center">No job applications received yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {overview.recentApplications.map((app) => (
                <li key={app.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {app.applicantName}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {app.positionApplied} · {app.email}
                    </div>
                  </div>
                  <span className="text-xs font-medium capitalize text-[#087A55] shrink-0">
                    {app.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
