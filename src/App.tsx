import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { auth, authFetch } from './lib/firebase.ts';
import type { AdminUserItem, PublicSiteData } from './types/cms.ts';
import { RouterProvider, useRouter } from './components/RouterContext.tsx';
import { PublicLayout } from './components/PublicLayout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { ProjectsPage } from './pages/ProjectsPage.tsx';
import { ProjectDetailPage } from './pages/ProjectDetailPage.tsx';
import { ClientsPage } from './pages/ClientsPage.tsx';
import { TeamPage } from './pages/TeamPage.tsx';
import { HseQualityPage } from './pages/HseQualityPage.tsx';
import { CareersPage } from './pages/CareersPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { AdminLoginPage } from './pages/admin/AdminLoginPage.tsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.tsx';

function AppRoutes() {
  const { path, navigate } = useRouter();
  const [siteData, setSiteData] = useState<PublicSiteData | null>(null);
  const [siteLoading, setSiteLoading] = useState(true);
  const [siteError, setSiteError] = useState<string | null>(null);

  const [adminUser, setAdminUser] = useState<AdminUserItem | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const fetchSiteData = useCallback(async () => {
    try {
      const res = await fetch('/api/public/site-data');
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          `Backend API server is not responding with JSON (HTTP ${res.status}). Make sure the backend server is published and /api/* requests are routed to it.`,
        );
      }
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Unable to load website content.');
      }
      setSiteData(json);
      setSiteError(null);

      // Dynamically sync SEO meta tags from CMS settings
      if (json.settings) {
        document.title = json.settings.seoTitle || `${json.settings.shortName} – ${json.settings.companyName}`;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && json.settings.seoDescription) {
          metaDesc.setAttribute('content', json.settings.seoDescription);
        }
      }
    } catch (err) {
      setSiteError(err instanceof Error ? err.message : 'Unable to load website content.');
    } finally {
      setSiteLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchSiteData();
  }, [fetchSiteData]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setAdminUser(null);
        setAuthChecked(true);
        return;
      }
      try {
        const res = await authFetch('/api/admin/me');
        if (res.ok) {
          const json = await res.json();
          setAdminUser(json.admin);
        } else {
          setAdminUser(null);
        }
      } catch {
        setAdminUser(null);
      } finally {
        setAuthChecked(true);
      }
    });
    return () => unsub();
  }, []);

  // Admin routes
  if (path === '/admin/login' || path === '/admin' || path.startsWith('/admin/')) {
    if (!authChecked) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F4F8F6] text-[#064E3B] gap-2.5 text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-[#087A55]" />
          Checking authentication...
        </div>
      );
    }

    if (!adminUser) {
      return (
        <AdminLoginPage
          companyName={siteData?.settings?.companyName}
          onAuthenticated={(admin) => {
            setAdminUser(admin);
            navigate('/admin', { replace: true });
          }}
        />
      );
    }

    return (
      <AdminDashboardPage
        adminUser={adminUser}
        onLoggedOut={() => {
          setAdminUser(null);
          navigate('/admin/login', { replace: true });
        }}
        onPublicDataChanged={fetchSiteData}
      />
    );
  }

  // Public loading state
  if (siteLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white text-[#064E3B] gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-[#087A55]" />
        <p className="text-sm font-medium text-[#1F2937]/70">
          Loading Dhaka Capital Trading Contracting...
        </p>
      </div>
    );
  }

  // Public error state
  if (siteError || !siteData || !siteData.settings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F8F6] p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-lg p-8 text-center">
          <h1 className="text-lg font-bold text-[#064E3B]">Temporarily Unavailable</h1>
          <p className="mt-2 text-sm text-slate-600">
            {siteError || 'Unable to load website data right now.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSiteLoading(true);
              void fetchSiteData();
            }}
            className="mt-5 px-5 py-2.5 rounded-md bg-[#087A55] text-white text-sm font-semibold hover:bg-[#064E3B]"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  let pageContent: React.ReactNode;
  if (path === '/' || path === '') {
    pageContent = <HomePage data={siteData} />;
  } else if (path === '/about') {
    pageContent = <AboutPage data={siteData} />;
  } else if (path === '/services') {
    pageContent = <ServicesPage data={siteData} />;
  } else if (path === '/projects') {
    pageContent = <ProjectsPage data={siteData} />;
  } else if (path.startsWith('/projects/')) {
    const slug = path.slice('/projects/'.length);
    pageContent = <ProjectDetailPage slug={slug} data={siteData} />;
  } else if (path === '/clients') {
    pageContent = <ClientsPage data={siteData} />;
  } else if (path === '/team') {
    pageContent = <TeamPage data={siteData} />;
  } else if (path === '/hse-quality') {
    pageContent = <HseQualityPage data={siteData} />;
  } else if (path === '/careers') {
    pageContent = <CareersPage data={siteData} />;
  } else if (path === '/contact') {
    pageContent = <ContactPage data={siteData} />;
  } else {
    pageContent = <HomePage data={siteData} />;
  }

  return <PublicLayout settings={siteData.settings}>{pageContent}</PublicLayout>;
}

export default function App() {
  return (
    <RouterProvider>
      <AppRoutes />
    </RouterProvider>
  );
}
