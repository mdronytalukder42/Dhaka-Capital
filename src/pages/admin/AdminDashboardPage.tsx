import React, { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  Handshake,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Settings,
  Shield,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { authFetch, logOut } from '../../lib/firebase.ts';
import type {
  AdminUserItem,
  ClientItem,
  CompanySettings,
  ContactInquiryItem,
  DashboardOverviewData,
  JobApplicationItem,
  JobPostItem,
  MediaLibraryItem,
  ProjectItem,
  ServiceItem,
  TeamMemberItem,
  TestimonialItem,
  WebsiteSectionItem,
} from '../../types/cms.ts';
import { DctcLogo } from '../../components/DctcLogo.tsx';
import { Link } from '../../components/RouterContext.tsx';
import { AdminToast, type ToastMessage } from '../../components/admin/AdminUi.tsx';
import { DashboardOverview } from '../../components/admin/DashboardOverview.tsx';
import { ProjectsManager } from '../../components/admin/ProjectsManager.tsx';
import { ClientsManager } from '../../components/admin/ClientsManager.tsx';
import { ServicesManager } from '../../components/admin/ServicesManager.tsx';
import { TeamManager } from '../../components/admin/TeamManager.tsx';
import { ProfileManager } from '../../components/admin/ProfileManager.tsx';
import { TestimonialsManager } from '../../components/admin/TestimonialsManager.tsx';
import { CareersManager } from '../../components/admin/CareersManager.tsx';
import { ApplicationsManager } from '../../components/admin/ApplicationsManager.tsx';
import { InquiriesManager } from '../../components/admin/InquiriesManager.tsx';
import { MediaManager } from '../../components/admin/MediaManager.tsx';
import { SettingsManager } from '../../components/admin/SettingsManager.tsx';
import { AdminUsersManager } from '../../components/admin/AdminUsersManager.tsx';

interface AdminDashboardPageProps {
  adminUser: AdminUserItem;
  onLoggedOut: () => void;
  onPublicDataChanged: () => Promise<void>;
}

const SIDEBAR_ITEMS = [
  { key: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'projects', label: 'Projects Management', icon: FolderKanban },
  { key: 'clients', label: 'Clients Management', icon: Handshake },
  { key: 'services', label: 'Services Management', icon: Wrench },
  { key: 'team', label: 'Team Management', icon: Users },
  { key: 'profile', label: 'Company Profile', icon: Building2 },
  { key: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { key: 'jobs', label: 'Careers Management', icon: Briefcase },
  { key: 'applications', label: 'Job Applications', icon: FileText },
  { key: 'inquiries', label: 'Contact Inquiries', icon: Mail },
  { key: 'media', label: 'Media Library', icon: ImageIcon },
  { key: 'settings', label: 'Website Settings', icon: Settings },
  { key: 'seo', label: 'SEO Settings', icon: Globe },
  { key: 'users', label: 'Admin Users', icon: Shield },
];

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  adminUser,
  onLoggedOut,
  onPublicDataChanged,
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [overview, setOverview] = useState<DashboardOverviewData | null>(null);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [clients, setClients] = useState<ClientItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [team, setTeam] = useState<TeamMemberItem[]>([]);
  const [sections, setSections] = useState<WebsiteSectionItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [jobs, setJobs] = useState<JobPostItem[]>([]);
  const [applications, setApplications] = useState<JobApplicationItem[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiryItem[]>([]);
  const [media, setMedia] = useState<MediaLibraryItem[]>([]);
  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const [users, setUsers] = useState<AdminUserItem[]>([]);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const loadAllAdminData = useCallback(async () => {
    try {
      const [
        ovRes,
        projRes,
        cliRes,
        srvRes,
        tmRes,
        secRes,
        testRes,
        jobRes,
        appRes,
        inqRes,
        medRes,
        setRes,
        usrRes,
      ] = await Promise.all([
        authFetch('/api/admin/overview'),
        authFetch('/api/admin/projects'),
        authFetch('/api/admin/clients'),
        authFetch('/api/admin/services'),
        authFetch('/api/admin/team'),
        authFetch('/api/admin/sections'),
        authFetch('/api/admin/testimonials'),
        authFetch('/api/admin/jobs'),
        authFetch('/api/admin/applications'),
        authFetch('/api/admin/inquiries'),
        authFetch('/api/admin/media'),
        authFetch('/api/admin/settings'),
        authFetch('/api/admin/users'),
      ]);

      const [
        ovJson,
        projJson,
        cliJson,
        srvJson,
        tmJson,
        secJson,
        testJson,
        jobJson,
        appJson,
        inqJson,
        medJson,
        setJson,
        usrJson,
      ] = await Promise.all([
        ovRes.json(),
        projRes.json(),
        cliRes.json(),
        srvRes.json(),
        tmRes.json(),
        secRes.json(),
        testRes.json(),
        jobRes.json(),
        appRes.json(),
        inqRes.json(),
        medRes.json(),
        setRes.json(),
        usrRes.json(),
      ]);

      if (ovRes.ok) setOverview(ovJson);
      if (projRes.ok) setProjects(projJson.projects || []);
      if (cliRes.ok) setClients(cliJson.clients || []);
      if (srvRes.ok) setServices(srvJson.services || []);
      if (tmRes.ok) setTeam(tmJson.team || []);
      if (secRes.ok) setSections(secJson.sections || []);
      if (testRes.ok) setTestimonials(testJson.testimonials || []);
      if (jobRes.ok) setJobs(jobJson.jobs || []);
      if (appRes.ok) setApplications(appJson.applications || []);
      if (inqRes.ok) setInquiries(inqJson.inquiries || []);
      if (medRes.ok) setMedia(medJson.media || []);
      if (setRes.ok) setSettings(setJson.settings || null);
      if (usrRes.ok) setUsers(usrJson.users || []);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadAllAdminData();
  }, [loadAllAdminData]);

  const handleRefreshAndSyncPublic = useCallback(async () => {
    await Promise.all([loadAllAdminData(), onPublicDataChanged()]);
  }, [loadAllAdminData, onPublicDataChanged]);

  const handleLogout = async () => {
    await logOut();
    onLoggedOut();
  };

  const activeLabel = SIDEBAR_ITEMS.find((i) => i.key === activeTab)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-[#F4F8F6] flex">
      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Navigation Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#064E3B] text-white flex flex-col shrink-0 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between shrink-0">
          <DctcLogo shortName="DCTC" companyName="DCTC Admin" variant="dark" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-white/75 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5" aria-label="Admin sidebar">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            const badgeCount =
              item.key === 'inquiries'
                ? overview?.counts.newInquiries || 0
                : item.key === 'applications'
                  ? overview?.counts.newApplications || 0
                  : 0;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#087A55] text-white'
                    : 'text-white/78 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <span className="truncate">{item.label}</span>
                </span>
                {badgeCount > 0 && (
                  <span className="font-mono text-[11px] font-bold text-[#E7C875] tabular-nums">
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md border border-slate-200 text-slate-700"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-xs text-slate-500 truncate">DCTC Admin / {activeLabel}</div>
              <h1 className="text-sm sm:text-base font-bold text-[#064E3B] truncate">{activeLabel}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block text-right">
              <div className="text-xs font-semibold text-slate-900">{adminUser.name}</div>
              <div className="text-[11px] text-slate-500 capitalize">{adminUser.role.replace('_', ' ')}</div>
            </div>
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#064E3B] whitespace-nowrap"
            >
              View Site
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <DashboardOverview
              overview={overview}
              loading={loading}
              onNavigateTab={setActiveTab}
            />
          )}
          {activeTab === 'projects' && (
            <ProjectsManager
              projects={projects}
              clients={clients}
              media={media}
              onMediaUploaded={(item) => setMedia((prev) => [item, ...prev])}
              onRefresh={handleRefreshAndSyncPublic}
              onToast={showToast}
            />
          )}
          {activeTab === 'clients' && (
            <ClientsManager
              clients={clients}
              media={media}
              onMediaUploaded={(item) => setMedia((prev) => [item, ...prev])}
              onRefresh={handleRefreshAndSyncPublic}
              onToast={showToast}
            />
          )}
          {activeTab === 'services' && (
            <ServicesManager
              services={services}
              media={media}
              onMediaUploaded={(item) => setMedia((prev) => [item, ...prev])}
              onRefresh={handleRefreshAndSyncPublic}
              onToast={showToast}
            />
          )}
          {activeTab === 'team' && (
            <TeamManager
              team={team}
              media={media}
              onMediaUploaded={(item) => setMedia((prev) => [item, ...prev])}
              onRefresh={handleRefreshAndSyncPublic}
              onToast={showToast}
            />
          )}
          {activeTab === 'profile' && (
            <ProfileManager
              sections={sections}
              media={media}
              onMediaUploaded={(item) => setMedia((prev) => [item, ...prev])}
              onRefresh={handleRefreshAndSyncPublic}
              onToast={showToast}
            />
          )}
          {activeTab === 'testimonials' && (
            <TestimonialsManager
              testimonials={testimonials}
              onRefresh={handleRefreshAndSyncPublic}
              onToast={showToast}
            />
          )}
          {activeTab === 'jobs' && (
            <CareersManager
              jobs={jobs}
              onRefresh={handleRefreshAndSyncPublic}
              onToast={showToast}
            />
          )}
          {activeTab === 'applications' && (
            <ApplicationsManager
              applications={applications}
              onRefresh={handleRefreshAndSyncPublic}
              onToast={showToast}
            />
          )}
          {activeTab === 'inquiries' && (
            <InquiriesManager
              inquiries={inquiries}
              onRefresh={handleRefreshAndSyncPublic}
              onToast={showToast}
            />
          )}
          {activeTab === 'media' && (
            <MediaManager
              media={media}
              onRefresh={handleRefreshAndSyncPublic}
              onToast={showToast}
            />
          )}
          {(activeTab === 'settings' || activeTab === 'seo') && settings && (
            <SettingsManager
              mode={activeTab}
              settings={settings}
              media={media}
              onMediaUploaded={(item) => setMedia((prev) => [item, ...prev])}
              onRefresh={handleRefreshAndSyncPublic}
              onToast={showToast}
            />
          )}
          {activeTab === 'users' && (
            <AdminUsersManager
              currentAdmin={adminUser}
              users={users}
              onRefresh={handleRefreshAndSyncPublic}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};
