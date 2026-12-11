import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Smartphone } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { publicGet, safeUrl } from '../lib/api';
import { MOBILE_APPS } from '../lib/projects';

export default function AppsPage() {
  const [settings, setSettings] = useState(null);
  const [apps, setApps] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    publicGet('/api/public/settings').then((d) => d && setSettings(d));
    publicGet('/api/public/apps').then((d) => setApps(d || []));
  }, []);

  const mergedApps = useMemo(() => {
    const byKey = new Map();
    MOBILE_APPS.forEach((p) => byKey.set(p.slug, p));
    (apps || []).forEach((a) => {
      const key = (a.slug || a.id || '').toLowerCase();
      if (key === 'site-yonetimi') return;
      const base = byKey.get(key);
      if (base) {
        byKey.set(key, {
          ...base,
          ...a,
          name: key === 'ticko' ? 'TİCKO' : (a.name || base.name),
          shortDescription: key === 'ticko' ? base.shortDescription : (a.shortDescription || base.shortDescription),
          links: {
            playStore: a.links?.playStore || base.links?.playStore || '',
            appStore: a.links?.appStore || base.links?.appStore || '',
            webDemo: a.links?.webDemo || base.links?.webDemo || ''
          }
        });
      } else {
        byKey.set(key || a.id, a);
      }
    });
    return Array.from(byKey.values());
  }, [apps]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-slate-900">
      <Navbar youtubeUrl={settings?.social?.youtube} />

      <section className="border-b border-white/10 bg-gradient-to-b from-[#0b1120] via-[#0f172a] to-[#131f3a] py-14 text-white md:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[12px] text-slate-300">
            <Smartphone className="h-3.5 w-3.5 text-blue-400" strokeWidth={1.75} />
            <span>KeskinDev Mobil</span>
          </div>
          <h1 className="mt-4 text-[34px] font-semibold leading-[1.1] tracking-[-0.025em] text-white sm:text-[44px] md:text-[52px]">
            Mobil Uygulamalar
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-slate-300 sm:text-[17px]">
            Günlük yaşam, odaklanma, proje yönetimi ve stok takibi için geliştirdiğimiz yüksek performanslı mobil uygulamalar.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-6 py-14 md:py-20">
        <div className="grid gap-6 md:grid-cols-2">
          {mergedApps.map((a) => {
            const cover = safeUrl(a.coverUrl);
            const web = safeUrl(a.links?.webDemo);
            const play = safeUrl(a.links?.playStore);
            const detailHref = `/proje/${encodeURIComponent(a.slug || a.id)}`;

            return (
              <article
                key={a.id}
                className="sticker-hover flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                {cover && (
                  <Link to={detailHref} className="block aspect-[16/9] overflow-hidden border-b border-slate-100 bg-slate-100">
                    <img src={cover} alt={a.name} loading="lazy" className="h-full w-full object-cover" />
                  </Link>
                )}
                <div className="flex flex-1 flex-col gap-3 p-6 md:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-md bg-blue-50 px-2.5 py-0.5 font-mono text-[12px] font-medium text-blue-700">
                      {a.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-slate-600">
                      <span className={`h-2 w-2 rounded-full ${(a.status || 'Yayında') === 'Yayında' ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                      {a.status || 'Yayında'}
                    </span>
                  </div>
                  <Link to={detailHref} className="hover:text-blue-600">
                    <h2 className="text-[24px] font-semibold tracking-tight">{a.name}</h2>
                  </Link>
                  <p className="text-[15px] leading-relaxed text-slate-600">{a.shortDescription || a.tagline}</p>
                  {a.highlight && (
                    <div className="rounded-lg bg-slate-50 px-3 py-2 text-[13px] font-medium text-slate-700">
                      {a.highlight}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(a.platforms || []).map((p) => (
                      <span key={p} className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[12px] text-slate-600">
                        {p}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
                    <Link
                      to={detailHref}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-slate-900 px-4 text-[14px] font-medium text-white transition-colors hover:bg-slate-800"
                    >
                      <span>Tanıtım sayfası</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                    </Link>
                    {web && (
                      <a
                        href={web}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 text-[14px] font-medium text-slate-700 hover:border-slate-400"
                      >
                        <span>Web</span>
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </a>
                    )}
                    {play && (
                      <a
                        href={play}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 text-[14px] font-medium text-slate-700 hover:border-slate-400"
                      >
                        <span>Google Play</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <Footer copyright={settings?.footer?.copyright} address={settings?.contact?.address} />
    </div>
  );
}
