import React, { useState } from 'react';
import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { signInWithGoogle, logOut, authFetch } from '../../lib/firebase.ts';
import type { AdminUserItem } from '../../types/cms.ts';
import { DctcLogo } from '../../components/DctcLogo.tsx';
import { Link } from '../../components/RouterContext.tsx';

interface AdminLoginPageProps {
  onAuthenticated: (admin: AdminUserItem) => void;
  companyName?: string;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  onAuthenticated,
  companyName = 'Dhaka Capital Trading Contracting',
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      const res = await authFetch('/api/admin/me');
      const json = await res.json();
      if (!res.ok) {
        await logOut();
        throw new Error(json.error || 'Access denied.');
      }
      onAuthenticated(json.admin);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F8F6] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Link to="/" className="focus:outline-none">
            <DctcLogo shortName="DCTC" companyName={companyName} variant="light" layout="stacked" />
          </Link>
        </div>

        <div className="bg-white border border-[#064E3B]/12 rounded-lg p-8 shadow-sm">
          <div className="w-11 h-11 rounded-md bg-[#F4F8F6] text-[#087A55] flex items-center justify-center mb-5">
            <ShieldCheck className="w-6 h-6" strokeWidth={1.75} />
          </div>
          <h1 className="text-xl font-bold text-[#064E3B] tracking-tight">
            Admin Dashboard Sign In
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Authorized {companyName} administrators may sign in with their verified Google account to manage projects, services, clients, team profiles, inquiries, and website settings.
          </p>

          {error && (
            <div className="mt-5 p-3.5 rounded-md bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="mt-6 w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-md bg-[#064E3B] hover:bg-[#087A55] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying Account...
              </>
            ) : (
              <>
                <svg className="w-4 h-4 bg-white rounded-full p-0.5" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.5 12.3c0-.8-.1-1.6-.2-2.4H12v4.6h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.4 7.3 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10.1 0 12s.4 3.8 1.2 5.4l4-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.3 0 3.2 2.6 1.2 6.6l4 3.1c1-2.9 3.6-4.9 6.8-4.9z"
                  />
                </svg>
                Sign in with Google
              </>
            )}
          </button>

          <p className="mt-5 text-xs text-slate-500 text-center leading-relaxed">
            Access is restricted to active accounts listed in the DCTC Admin Users directory.
          </p>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-[#087A55] hover:text-[#064E3B] font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
};
