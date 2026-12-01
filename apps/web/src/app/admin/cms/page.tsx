'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Globe, Megaphone, Save } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminStatusBadge, AdminToastBanner } from '@/components/admin/AdminPrimitives';
import { listEntitiesApi, patchEntityApi } from '@/lib/admin/adminClientApi';
import { AdminCmsConfig } from '@/lib/admin/types';

export default function AdminCmsPage() {
  const [cms, setCms] = useState<AdminCmsConfig | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<AdminCmsConfig>('cms');
    if (res.ok && res.data) setCms(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!cms) return;
    setSaving(true);
    const res = await patchEntityApi<AdminCmsConfig>('cms', cms as unknown as Record<string, unknown>);
    setSaving(false);
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Could not update CMS.' });
      return;
    }
    setToast({ type: 'success', text: 'Homepage CMS, announcement banner & SEO synced live!' });
    load();
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    if (!cms) return;
    const sorted = [...cms.sections].sort((a, b) => a.order - b.order);
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const copy = [...sorted];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    setCms({
      ...cms,
      sections: copy.map((sec, i) => ({ ...sec, order: i + 1 })),
    });
  };

  if (!cms) {
    return (
      <AdminShell title="Content & Homepage CMS" resource="cms">
        <div className="h-56 rounded-2xl bg-white/[0.03] border border-white/10 animate-pulse" />
      </AdminShell>
    );
  }

  const orderedSections = [...cms.sections].sort((a, b) => a.order - b.order);

  return (
    <AdminShell
      title="Content & Homepage CMS"
      subtitle="Control homepage hero messaging, live announcement bar, section visibility, and static page SEO."
      resource="cms"
      actions={
        <button
          type="button"
          disabled={saving}
          onClick={() => handleSave()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
        >
          <Save size={14} />
          {saving ? 'Publishing...' : 'Publish Changes'}
        </button>
      }
    >
      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
            <h2
              style={{ fontFamily: 'var(--font-body)' }}
              className="text-base font-bold text-white normal-case tracking-normal"
            >
              Homepage Hero Overlay
            </h2>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Eyebrow Tag</label>
              <input
                value={cms.heroEyebrow}
                onChange={(e) => setCms({ ...cms, heroEyebrow: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Hero Headline</label>
              <input
                value={cms.heroTitle}
                onChange={(e) => setCms({ ...cms, heroTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Hero Subtitle</label>
              <textarea
                rows={2}
                value={cms.heroSubtitle}
                onChange={(e) => setCms({ ...cms, heroSubtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Primary CTA Label</label>
                <input
                  value={cms.heroCtaLabel}
                  onChange={(e) => setCms({ ...cms, heroCtaLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Primary CTA URL</label>
                <input
                  value={cms.heroCtaHref}
                  onChange={(e) => setCms({ ...cms, heroCtaHref: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2
                style={{ fontFamily: 'var(--font-body)' }}
                className="text-base font-bold text-white normal-case tracking-normal flex items-center gap-2"
              >
                <Megaphone size={16} className="text-[#38BDF8]" />
                Global Announcement Banner
              </h2>
              <AdminStatusBadge status={cms.announcementBanner.enabled ? 'PUBLISHED' : 'UNPUBLISHED'} />
            </div>
            <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
              <input
                type="checkbox"
                checked={cms.announcementBanner.enabled}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    announcementBanner: {
                      ...cms.announcementBanner,
                      enabled: e.target.checked,
                      status: e.target.checked ? 'PUBLISHED' : 'UNPUBLISHED',
                    },
                  })
                }
                className="accent-[#00AEEF]"
              />
              Display banner across public TripJugaadu homepage
            </label>
            <div>
              <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Banner Copy</label>
              <input
                value={cms.announcementBanner.text}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    announcementBanner: { ...cms.announcementBanner, text: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Link Label</label>
                <input
                  value={cms.announcementBanner.linkLabel}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      announcementBanner: { ...cms.announcementBanner, linkLabel: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">Link Target</label>
                <input
                  value={cms.announcementBanner.linkHref}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      announcementBanner: { ...cms.announcementBanner, linkHref: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-base font-bold text-white normal-case tracking-normal"
          >
            Homepage Sections Visibility & Order
          </h2>
          <div className="space-y-2">
            {orderedSections.map((sec, idx) => (
              <div
                key={sec.id}
                className="p-3 rounded-xl border border-white/10 bg-[#041024] flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <span className="text-xs font-bold text-white">{sec.label}</span>
                  <span className="text-[11px] text-[#94A3B8] ml-2">#{sec.order}</span>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs text-[#CBD5E1] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sec.visible}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          sections: cms.sections.map((s) =>
                            s.id === sec.id ? { ...s, visible: e.target.checked } : s
                          ),
                        })
                      }
                      className="accent-[#00AEEF]"
                    />
                    Visible
                  </label>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    className="p-1.5 rounded-lg border border-white/10 text-[#CBD5E1] hover:border-white/30"
                    aria-label="Move up"
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    className="p-1.5 rounded-lg border border-white/10 text-[#CBD5E1] hover:border-white/30"
                    aria-label="Move down"
                  >
                    <ArrowDown size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
          <h2
            style={{ fontFamily: 'var(--font-body)' }}
            className="text-base font-bold text-white normal-case tracking-normal flex items-center gap-2"
          >
            <Globe size={16} className="text-[#38BDF8]" />
            Static Editorial Pages & SEO
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {cms.pages.map((page) => (
              <div key={page.id} className="p-4 rounded-xl border border-white/10 bg-[#041024] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{page.title}</span>
                  <AdminStatusBadge status={page.status} />
                </div>
                <input
                  value={page.seoTitle}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      pages: cms.pages.map((p) =>
                        p.id === page.id ? { ...p, seoTitle: e.target.value } : p
                      ),
                    })
                  }
                  placeholder="SEO Title"
                  className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
                />
                <textarea
                  rows={2}
                  value={page.seoDescription}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      pages: cms.pages.map((p) =>
                        p.id === page.id ? { ...p, seoDescription: e.target.value } : p
                      ),
                    })
                  }
                  placeholder="SEO Meta Description"
                  className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
                />
              </div>
            ))}
          </div>
        </div>
      </form>

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
