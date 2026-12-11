import React, { useEffect, useState } from 'react';
import { ExternalLink, Globe } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { publicGet } from '../lib/api';
import { WEB_SITES } from '../lib/projects';

export default function WebsitesPage() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    publicGet('/api/public/settings').then((d) => d && setSettings(d));
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-slate-900">
      <Navbar youtubeUrl={settings?.social?.youtube} />

      <section className="border-b border-white/10 bg-gradient-to-b from-[#0b1120] via-[#0f172a] to-[#131f3a] py-14 text-white md:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[12px] text-slate-300">
            <Globe className="h-3.5 w-3.5 text-blue-400" strokeWidth={1.75} />
            <span>Canlı Platformlar</span>
          </div>
          <h1 className="mt-4 text-[34px] font-semibold leading-[1.1] tracking-[-0.025em] text-white sm:text-[44px] md:text-[52px]">
            Web Sitelerimiz
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-slate-300 sm:text-[17px]">
            Cloudflare kenar ağı ve modern web teknolojileriyle geliştirdiğimiz, aktif olarak yayında olan web platformları ve SaaS sistemleri.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-6 py-14 md:py-20">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {WEB_SITES.map((site) => (
            <a
              key={site.id}
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="sticker-hover group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              {/* Clean browser bar */}
              <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50 px-4 py-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-slate-300" />
                  <span className="ml-1.5 truncate font-mono text-[11px] text-slate-500">{site.displayDomain}</span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {site.status}
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-3 p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-blue-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-blue-700">
                    {site.category}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] text-slate-600">
                    {site.module}
                  </span>
                </div>
                <h2 className="text-[20px] font-semibold tracking-tight text-slate-900 group-hover:text-blue-600">
                  {site.name}
                </h2>
                <p className="text-[15px] leading-relaxed text-slate-600">{site.description}</p>
                <div className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[14px] font-medium text-blue-600">
                  <span>Siteyi ziyaret et</span>
                  <ExternalLink className="h-4 w-4" strokeWidth={1.75} />
                </div>
              </div>
            </a>
          ))}
        </div>
      </main>

      <Footer copyright={settings?.footer?.copyright} address={settings?.contact?.address} />
    </div>
  );
}
