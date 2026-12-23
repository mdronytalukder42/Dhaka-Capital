import React, { useState } from 'react';
import {
  ArrowRight,
  Lock,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from 'lucide-react';
import type { CompanySettings } from '../types/cms.ts';
import { DctcLogo } from './DctcLogo.tsx';
import { Link, useRouter } from './RouterContext.tsx';

interface PublicLayoutProps {
  settings: CompanySettings;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/projects' },
  { label: 'Clients', to: '/clients' },
  { label: 'Team', to: '/team' },
  { label: 'Careers', to: '/careers' },
];

export const PublicLayout: React.FC<PublicLayoutProps> = ({ settings, children }) => {
  const { path } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (to: string) => {
    if (to === '/') return path === '/';
    return path === to || path.startsWith(`${to}/`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1F2937]">
      {/* Clean Single-Row Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#064E3B]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087A55] rounded-md"
            aria-label={`${settings.companyName} Home`}
          >
            <DctcLogo
              logoUrl={settings.logoUrl}
              shortName={settings.shortName}
              companyName={settings.companyName}
              variant="light"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'text-[#087A55] border-[#087A55]'
                      : 'text-[#1F2937]/80 border-transparent hover:text-[#087A55] hover:border-[#087A55]/40'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#087A55] hover:bg-[#064E3B] rounded-md transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#087A55]"
            >
              Contact Us
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#064E3B]/15 text-[#064E3B] hover:bg-[#F4F8F6] transition-colors"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-[#064E3B]/10 shadow-lg">
            <nav className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#F4F8F6] text-[#087A55]'
                        : 'text-[#1F2937] hover:bg-[#F4F8F6]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                to="/hse-quality"
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive('/hse-quality')
                    ? 'bg-[#F4F8F6] text-[#087A55]'
                    : 'text-[#1F2937] hover:bg-[#F4F8F6]'
                }`}
              >
                HSE &amp; Quality
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#087A55] text-white text-sm font-semibold hover:bg-[#064E3B] transition-colors"
              >
                Contact Us
                <ArrowRight className="w-4 h-4" />
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Quiet Corporate Footer */}
      <footer className="bg-[#064E3B] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-4">
              <DctcLogo
                logoUrl={settings.logoUrl}
                shortName={settings.shortName}
                companyName={settings.companyName}
                variant="dark"
                layout="stacked"
              />
              <p className="text-sm text-white/80 leading-relaxed max-w-xs">
                {settings.companyName} ({settings.shortName}) — {settings.tagline}
              </p>
              <p className="text-xs font-mono text-[#E7C875] tabular-nums">
                CR No: {settings.crNumber} · P.O. Box: {settings.poBox}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Company</h3>
              <ul className="space-y-2.5 text-sm text-white/75">
                <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link to="/services" className="hover:text-white transition-colors">Our Services</Link></li>
                <li><Link to="/projects" className="hover:text-white transition-colors">Projects Portfolio</Link></li>
                <li><Link to="/clients" className="hover:text-white transition-colors">Clients &amp; Partners</Link></li>
                <li><Link to="/team" className="hover:text-white transition-colors">Leadership Team</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Standards &amp; Careers</h3>
              <ul className="space-y-2.5 text-sm text-white/75">
                <li><Link to="/hse-quality" className="hover:text-white transition-colors">HSE &amp; Quality Policy</Link></li>
                <li><Link to="/careers" className="hover:text-white transition-colors">Current Openings</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">Request a Proposal</Link></li>
                <li>
                  <Link
                    to="/admin/login"
                    className="inline-flex items-center gap-1.5 hover:text-[#E7C875] transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Admin Portal
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Contact</h3>
              <ul className="space-y-3 text-sm text-white/80">
                <li className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-[#C69B36] shrink-0 mt-0.5" />
                  <div className="space-y-0.5 font-mono text-xs tabular-nums">
                    <div>
                      <a href={`tel:${settings.phonePrimary.replace(/\s+/g, '')}`} className="hover:text-white">
                        {settings.phonePrimary}
                      </a>
                    </div>
                    {settings.phoneSecondary && (
                      <div>
                        <a href={`tel:${settings.phoneSecondary.replace(/\s+/g, '')}`} className="hover:text-white">
                          {settings.phoneSecondary}
                        </a>
                      </div>
                    )}
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-[#C69B36] shrink-0 mt-0.5" />
                  <a href={`mailto:${settings.email}`} className="hover:text-white break-all">
                    {settings.email}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#C69B36] shrink-0 mt-0.5" />
                  <span>{settings.address}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/65">
            <p>
              © {new Date().getFullYear()} {settings.companyName}. All rights reserved.
            </p>
            <p>{settings.footerText}</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
