import React, { useEffect, useState } from 'react';
import { Compass, ExternalLink, Eye, X } from 'lucide-react';
import { publicGet } from '../lib/api';
import { WEB_SITES } from '../lib/projects';

export default function WebsitesGrid() {
  const [sites, setSites] = useState(WEB_SITES);
  const [previewSite, setPreviewSite] = useState(null);

  useEffect(() => {
    publicGet('/api/public/websites').then((data) => {
      if (Array.isArray(data) && data.length > 0) {
        setSites(
          data.map((s) => ({
            ...s,
            displayDomain: s.display_domain || s.url.replace(/^https?:\/\//i, '').replace(/\/.*$/, ''),
            noIframe: Boolean(s.no_iframe)
          }))
        );
      }
    });
  }, []);

  useEffect(() => {
    if (!previewSite) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setPreviewSite(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewSite]);

  return (
    <>
      <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {sites.map((site) => (
          <article
            key={site.id}
            className="card-lift group flex flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white hover:border-black/20"
          >
            {/* Browser top bar */}
            <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] bg-[#f6f5f2] px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-black/15" />
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-black/15" />
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-black/15" />
                <span className="ml-1.5 truncate font-mono text-[11px] text-[#71717a]">{site.displayDomain}</span>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                {site.status}
              </span>
            </div>

            {/* Live Site Preview or Clean Fallback for X-Frame-Options: SAMEORIGIN */}
            {site.noIframe ? (
              <a
                href={site.url}
                target="_blank"
                rel="noopener noreferrer"
                className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden border-b border-black/[0.06] bg-gradient-to-br from-[#06281e] via-[#0a3a2b] to-[#0e1a16] p-5 text-white"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                    <Compass className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Mümin Pusulası</span>
                  </span>
                  <span className="font-mono text-[10px] text-emerald-200/70">Diyanet Uyumlu</span>
                </div>
                <div>
                  <div className="text-[20px] font-semibold tracking-tight text-white">Ezan Vakitleri &amp; Kıble</div>
                  <div className="mt-1 text-[12px] text-emerald-100/75">
                    Canlı vakit sayacı, kıble pusulası ve 8 masaüstü widget
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[11px] text-emerald-200/80">
                  <span>{site.displayDomain}</span>
                  <span className="inline-flex items-center gap-1 text-white">
                    Aç <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                  </span>
                </div>
              </a>
            ) : (
              <div
                onClick={() => setPreviewSite(site)}
                className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-black/[0.06] bg-[#0e0f12]"
              >
                <iframe
                  src={site.url}
                  title={`${site.name} canlı önizleme`}
                  loading="lazy"
                  sandbox="allow-scripts allow-same-origin"
                  className="pointer-events-none absolute left-0 top-0 h-[800px] w-[1280px] origin-top-left scale-[0.30] border-0 bg-white sm:scale-[0.29]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0e0f12]/90 px-3 py-1.5 text-[12px] font-medium text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Canlı önizle</span>
                </span>
              </div>
            )}

            {/* Info & Actions */}
            <div className="flex flex-1 flex-col gap-3 p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#f6f5f2] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#52525b]">
                  {site.category}
                </span>
                <span className="rounded-md bg-black/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-[#71717a]">
                  {site.module}
                </span>
              </div>
              <h3 className="text-[20px] font-medium tracking-tight text-[#111214] group-hover:text-[#e85d2a]">
                {site.name}
              </h3>
              <p className="text-[14px] leading-relaxed text-[#52525b]">{site.description}</p>
              <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-4">
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#e85d2a] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#cf4d1f]"
                >
                  <span>Siteyi aç</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
                {!site.noIframe && (
                  <button
                    type="button"
                    onClick={() => setPreviewSite(site)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-black/15 bg-white px-3.5 text-[13px] font-medium text-[#111214] transition-colors hover:border-black/40"
                  >
                    <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Önizle</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Interactive Live Preview Modal */}
      {previewSite && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.target === e.currentTarget && setPreviewSite(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px] md:p-8"
        >
          <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0e0f12] shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3 text-white">
              <div className="min-w-0">
                <div className="text-[15px] font-medium">{previewSite.name}</div>
                <div className="truncate font-mono text-[11px] text-white/55">{previewSite.displayDomain}</div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewSite.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#e85d2a] px-3 text-[12px] font-medium text-white hover:bg-[#cf4d1f]"
                >
                  <span>Yeni sekmede aç</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewSite(null)}
                  aria-label="Kapat"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
            <iframe
              src={previewSite.url}
              title={previewSite.name}
              className="h-full w-full flex-1 border-0 bg-white"
            />
          </div>
        </div>
      )}
    </>
  );
}
