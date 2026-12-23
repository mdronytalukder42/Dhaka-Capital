import React, { useEffect, useState } from 'react';
import { ExternalLink, Save } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { CompanySettings, MediaLibraryItem } from '../../types/cms.ts';
import { ImageUploadField } from './ImageUploadField.tsx';

interface SettingsManagerProps {
  mode: 'settings' | 'seo';
  settings: CompanySettings;
  media: MediaLibraryItem[];
  onMediaUploaded: (item: MediaLibraryItem) => void;
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export const SettingsManager: React.FC<SettingsManagerProps> = ({
  mode,
  settings,
  media,
  onMediaUploaded,
  onRefresh,
  onToast,
}) => {
  const [form, setForm] = useState<CompanySettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          companyName: form.companyName,
          shortName: form.shortName,
          tagline: form.tagline,
          logoUrl: form.logoUrl || '',
          faviconUrl: form.faviconUrl || '',
          establishedDate: form.establishedDate,
          crNumber: form.crNumber,
          poBox: form.poBox,
          location: form.location,
          address: form.address,
          phonePrimary: form.phonePrimary,
          phoneSecondary: form.phoneSecondary,
          whatsappNumber: form.whatsappNumber,
          email: form.email,
          workingHours: form.workingHours,
          mapEmbedUrl: form.mapEmbedUrl || '',
          heroTitle: form.heroTitle,
          heroSubtitle: form.heroSubtitle,
          heroImageUrl: form.heroImageUrl || '',
          aboutImageUrl: form.aboutImageUrl || '',
          footerText: form.footerText,
          socialLinks: form.socialLinks || {},
          stats: form.stats || { established: '2025', employees: '40+', clients: '7+', projects: '7+' },
          seoTitle: form.seoTitle,
          seoDescription: form.seoDescription,
          seoKeywords: form.seoKeywords,
          ogImageUrl: form.ogImageUrl || '',
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save settings.');
      await onRefresh();
      onToast('success', mode === 'seo' ? 'SEO settings saved.' : 'Website settings saved.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'seo') {
    return (
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-lg p-6 space-y-5 max-w-3xl">
        <div>
          <h2 className="text-base font-bold text-[#064E3B]">SEO &amp; Social Metadata</h2>
          <p className="text-xs text-slate-500">Controls search engine titles, descriptions, and Open Graph sharing cards.</p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Meta Title (30–60 chars recommended)</label>
          <input
            type="text"
            value={form.seoTitle}
            onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Meta Description (120–160 chars recommended)</label>
          <textarea
            rows={3}
            value={form.seoDescription}
            onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Keywords (comma-separated)</label>
          <textarea
            rows={2}
            value={form.seoKeywords}
            onChange={(e) => setForm({ ...form, seoKeywords: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
          />
        </div>

        <ImageUploadField
          label="Open Graph Social Share Image"
          value={form.ogImageUrl || ''}
          category="general"
          mediaLibrary={media}
          onUploaded={onMediaUploaded}
          onChange={(url) => setForm({ ...form, ogImageUrl: url })}
        />

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs">
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#087A55] hover:underline">
            View sitemap.xml <ExternalLink className="w-3 h-3" />
          </a>
          <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#087A55] hover:underline">
            View robots.txt <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#087A55] hover:bg-[#064E3B] text-white text-sm font-semibold">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save SEO Settings'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-lg p-6 space-y-6 max-w-4xl">
      <div>
        <h2 className="text-base font-bold text-[#064E3B]">Website &amp; Company Settings</h2>
        <p className="text-xs text-slate-500">All updates immediately reflect on the public DCTC website.</p>
      </div>

      {/* Branding */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name</label>
          <input type="text" required value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Short Name / Acronym</label>
          <input type="text" required value={form.shortName} onChange={(e) => setForm({ ...form, shortName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
          <input type="text" required value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
        </div>
        <div className="sm:col-span-2">
          <ImageUploadField label="Custom Logo Image (leave blank to use default DCTC skyline mark)" value={form.logoUrl || ''} category="general" mediaLibrary={media} onUploaded={onMediaUploaded} onChange={(url) => setForm({ ...form, logoUrl: url })} />
        </div>
      </div>

      {/* Homepage Hero */}
      <div className="space-y-4 pt-4 border-t border-slate-100">
        <h3 className="text-sm font-bold text-[#064E3B]">Homepage Hero</h3>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Headline</label>
          <input type="text" required value={form.heroTitle} onChange={(e) => setForm({ ...form, heroTitle: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Supporting Text</label>
          <textarea rows={3} value={form.heroSubtitle} onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
        </div>
        <ImageUploadField label="Hero Background Image" value={form.heroImageUrl || ''} category="general" mediaLibrary={media} onUploaded={onMediaUploaded} onChange={(url) => setForm({ ...form, heroImageUrl: url })} />
      </div>

      {/* Homepage Statistics */}
      <div className="space-y-3 pt-4 border-t border-slate-100">
        <h3 className="text-sm font-bold text-[#064E3B]">Company Statistics Strip</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(['established', 'employees', 'clients', 'projects'] as const).map((key) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-slate-700 mb-1 capitalize">{key}</label>
              <input
                type="text"
                value={form.stats?.[key] || ''}
                onChange={(e) => setForm({ ...form, stats: { ...form.stats, [key]: e.target.value } })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md font-mono"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Contact & Registration */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
        <h3 className="sm:col-span-2 text-sm font-bold text-[#064E3B]">Contact &amp; Registration</h3>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Phone</label>
          <input type="text" required value={form.phonePrimary} onChange={(e) => setForm({ ...form, phonePrimary: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md font-mono" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Secondary Phone</label>
          <input type="text" value={form.phoneSecondary} onChange={(e) => setForm({ ...form, phoneSecondary: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md font-mono" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Number (digits only)</label>
          <input type="text" value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md font-mono" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">CR Number</label>
          <input type="text" required value={form.crNumber} onChange={(e) => setForm({ ...form, crNumber: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md font-mono" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">P.O. Box</label>
          <input type="text" required value={form.poBox} onChange={(e) => setForm({ ...form, poBox: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md font-mono" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
          <input type="text" required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Established Date</label>
          <input type="text" required value={form.establishedDate} onChange={(e) => setForm({ ...form, establishedDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Full Display Address</label>
          <input type="text" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Google Maps Embed URL</label>
          <input type="url" value={form.mapEmbedUrl || ''} onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Footer Text</label>
          <input type="text" required value={form.footerText} onChange={(e) => setForm({ ...form, footerText: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex justify-end">
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#087A55] hover:bg-[#064E3B] text-white text-sm font-semibold">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
};
