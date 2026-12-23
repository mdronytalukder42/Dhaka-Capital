import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { MediaLibraryItem, WebsiteSectionItem } from '../../types/cms.ts';
import { ImageUploadField } from './ImageUploadField.tsx';

interface ProfileManagerProps {
  sections: WebsiteSectionItem[];
  media: MediaLibraryItem[];
  onMediaUploaded: (item: MediaLibraryItem) => void;
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export const ProfileManager: React.FC<ProfileManagerProps> = ({
  sections,
  media,
  onMediaUploaded,
  onRefresh,
  onToast,
}) => {
  const [selectedId, setSelectedId] = useState<number | null>(sections[0]?.id ?? null);
  const current = sections.find((s) => s.id === selectedId) || sections[0] || null;
  const [draft, setDraft] = useState<WebsiteSectionItem | null>(current);
  const [itemsJson, setItemsJson] = useState<string>(() =>
    JSON.stringify(current?.items || [], null, 2),
  );
  const [saving, setSaving] = useState(false);

  const selectSection = (sec: WebsiteSectionItem) => {
    setSelectedId(sec.id);
    setDraft(sec);
    setItemsJson(JSON.stringify(sec.items || [], null, 2));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    let parsedItems: Array<Record<string, unknown>> = [];
    try {
      const parsed = JSON.parse(itemsJson);
      if (!Array.isArray(parsed)) {
        throw new Error('Items must be a valid JSON array.');
      }
      parsedItems = parsed;
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Invalid structured items JSON.');
      return;
    }

    setSaving(true);
    try {
      const res = await authFetch(`/api/admin/sections/${draft.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: draft.title,
          subtitle: draft.subtitle || '',
          content: draft.content || '',
          items: parsedItems,
          imageUrl: draft.imageUrl || '',
          isVisible: draft.isVisible,
          displayOrder: draft.displayOrder,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update section.');
      await onRefresh();
      onToast('success', `"${draft.title}" saved and live on the website.`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (!draft) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-12 text-center text-sm text-slate-500">
        No company profile sections found.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-3 h-fit space-y-1">
        {sections.map((sec) => {
          const active = draft.id === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => selectSection(sec)}
              className={`w-full text-left px-3.5 py-2.5 rounded-md text-sm transition-colors flex items-center justify-between gap-2 ${
                active
                  ? 'bg-[#087A55] text-white font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="truncate">{sec.title}</span>
              <span className={`text-[11px] shrink-0 ${active ? 'text-white/80' : 'text-slate-400'}`}>
                {sec.isVisible ? 'Visible' : 'Hidden'}
              </span>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSave}
        className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-6 space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-[#064E3B]">{draft.title}</h2>
            <p className="text-xs text-slate-500 font-mono">key: {draft.sectionKey}</p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.isVisible}
              onChange={(e) => setDraft({ ...draft, isVisible: e.target.checked })}
            />
            Visible
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Section Title *</label>
            <input
              type="text"
              required
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subtitle / Kicker</label>
            <input
              type="text"
              value={draft.subtitle || ''}
              onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Body Content (blank line starts new paragraph)
          </label>
          <textarea
            rows={6}
            value={draft.content || ''}
            onChange={(e) => setDraft({ ...draft, content: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md leading-relaxed"
          />
        </div>

        <ImageUploadField
          label="Section Image (Optional)"
          value={draft.imageUrl || ''}
          category="general"
          mediaLibrary={media}
          onUploaded={onMediaUploaded}
          onChange={(url) => setDraft({ ...draft, imageUrl: url })}
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Structured Items (JSON Array)
          </label>
          <textarea
            rows={8}
            value={itemsJson}
            onChange={(e) => setItemsJson(e.target.value)}
            className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-md bg-slate-50 leading-relaxed"
          />
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#087A55] hover:bg-[#064E3B] disabled:opacity-60 text-white text-sm font-semibold"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Section'}
          </button>
        </div>
      </form>
    </div>
  );
};
