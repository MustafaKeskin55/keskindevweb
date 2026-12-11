import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ExternalLink, Gamepad2, Globe, Play, Smartphone, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { publicGet, safeUrl, ytId } from '../lib/api';
import { WEB_PROJECTS } from '../lib/projects';

export default function DetailPage({ kind }) {
  const { slug } = useParams();
  const [settings, setSettings] = useState(null);
  const [item, setItem] = useState(undefined);
  const [lightbox, setLightbox] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    publicGet('/api/public/settings').then((d) => d && setSettings(d));

    const endpoint = kind === 'game' ? `/api/public/games/${encodeURIComponent(slug)}` : `/api/public/apps/${encodeURIComponent(slug)}`;
    publicGet(endpoint).then((data) => {
      if (data) {
        if (kind === 'app') {
          const fallback = WEB_PROJECTS.find((p) => p.slug === (data.slug || slug));
          if (fallback) {
            const isLegacyTicko = (data.slug || slug) === 'ticko' && /biletleme|ticket/i.test(`${data.shortDescription || ''} ${data.fullDescription || ''}`);
            setItem({
              ...fallback,
              ...data,
              name: isLegacyTicko ? fallback.name : (data.name || fallback.name),
              shortDescription: isLegacyTicko ? fallback.shortDescription : (data.shortDescription || fallback.shortDescription),
              fullDescription: isLegacyTicko ? fallback.fullDescription : (data.fullDescription || fallback.fullDescription),
              links: {
                playStore: data.links?.playStore || fallback.links?.playStore || '',
                appStore: data.links?.appStore || fallback.links?.appStore || '',
                webDemo: data.links?.webDemo || fallback.links?.webDemo || ''
              },
              features: (isLegacyTicko || !data.features?.length) ? fallback.features : data.features
            });
            return;
          }
        }
        setItem(data);
      } else if (kind === 'app') {
        const fallback = WEB_PROJECTS.find((p) => p.slug === slug || p.id === slug);
        setItem(fallback || null);
      } else {
        setItem(null);
      }
    });
  }, [kind, slug]);

  if (item === undefined) {
    return (
      <div className="min-h-screen bg-paper text-ink">
        <Navbar youtubeUrl={settings?.social?.youtube} />
        <main className="mx-auto max-w-[1120px] px-6 py-20 text-ink-muted">Yükleniyor</main>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-paper text-ink">
        <Navbar youtubeUrl={settings?.social?.youtube} />
        <main className="mx-auto max-w-[1120px] px-6 py-20">
          <h1 className="text-[32px] font-semibold">İçerik bulunamadı</h1>
          <p className="mt-2 text-ink-2">Aradığınız {kind === 'game' ? 'oyun' : 'proje'} sayfası bulunamadı veya yayında değil.</p>
          <Link to="/" className="mt-6 inline-flex items-center gap-2 border-b-2 border-sun pb-0.5 font-medium text-ink">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            <span>Ana sayfaya dön</span>
          </Link>
        </main>
      </div>
    );
  }

  const isGame = kind === 'game';
  const title = isGame ? item.title : item.name;
  const fallbackCover = isGame && (item.slug || slug) === 'ada-medeniyeti' ? '/assets/cover-ada.jpg' : '';
  const coverUrl = safeUrl(isGame ? (item.cover_url || fallbackCover) : item.coverUrl);
  const coverColor = item.cover_color || '#ffc53d';
  const shortDesc = isGame ? item.short_description : (item.shortDescription || item.tagline);
  const fullDesc = isGame ? item.description : item.fullDescription;
  const status = item.status || 'Yayında';
  const metaParts = isGame
    ? [item.studio || 'Seyir Games', item.genre, item.age_range].filter(Boolean)
    : [item.category, ...(item.platforms || [])].filter(Boolean);

  const playUrl = safeUrl(isGame ? item.play_url : item.links?.webDemo);
  const storeUrl = safeUrl(isGame ? item.store_url : item.links?.playStore);
  const appStoreUrl = safeUrl(isGame ? '' : item.links?.appStore);
  const videoUrl = safeUrl(isGame ? item.video_url : item.videoUrl);
  const videoYtId = ytId(videoUrl);

  const features = Array.isArray(item.features) ? item.features : [];
  const techStack = Array.isArray(item.techStack) ? item.techStack : [];
  const gallery = (Array.isArray(item.gallery) ? item.gallery : []).map(safeUrl).filter(Boolean);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar youtubeUrl={settings?.social?.youtube} />

      <main className="mx-auto max-w-[1120px] px-6 py-10 md:py-16">
        <Link
          to={isGame ? '/oyunlar' : '/uygulamalar'}
          className="mb-8 inline-flex items-center gap-2 text-[14px] font-medium text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          <span>{isGame ? 'Tüm oyunlara dön' : 'Tüm uygulamalara dön'}</span>
        </Link>

        {/* Hero */}
        <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-2.5 font-mono text-[12px] text-ink-muted">
              <span className="rounded-[6px] border border-ink/20 bg-card px-2 py-0.5 text-ink">{status}</span>
              <span>{metaParts.join(' · ')}</span>
            </div>
            <h1 className="text-[36px] font-semibold leading-[1.08] tracking-[-0.025em] md:text-[52px]">
              {title}
            </h1>
            {shortDesc && (
              <p className="mt-4 max-w-[36rem] text-[18px] leading-[1.55] text-ink-2">{shortDesc}</p>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              {playUrl && (
                <a
                  href={playUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#e85d2a] px-5 text-[15px] font-medium text-white transition-colors hover:bg-[#cf4d1f]"
                >
                  {isGame ? <Gamepad2 className="h-[18px] w-[18px]" strokeWidth={1.75} /> : <Globe className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                  <span>{isGame ? 'Hemen oyna' : 'Web sitesini aç'}</span>
                </a>
              )}
              {storeUrl && (
                <a
                  href={storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-[10px] border-2 border-ink bg-card px-5 text-[15px] font-medium text-ink transition-colors duration-150 hover:bg-paper-alt"
                >
                  <Smartphone className="h-4 w-4" strokeWidth={1.75} />
                  <span>{isGame ? 'Mağaza' : 'Google Play'}</span>
                </a>
              )}
              {appStoreUrl && (
                <a
                  href={appStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-[10px] border-2 border-ink bg-card px-5 text-[15px] font-medium text-ink transition-colors duration-150 hover:bg-paper-alt"
                >
                  <ExternalLink className="h-4 w-4" strokeWidth={1.75} />
                  <span>App Store</span>
                </a>
              )}
              {videoUrl && !videoYtId && (
                <a
                  href={videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-[10px] border-2 border-ink bg-card px-5 text-[15px] font-medium text-ink transition-colors duration-150 hover:bg-paper-alt"
                >
                  <Play className="h-4 w-4" strokeWidth={1.75} />
                  <span>Tanıtım videosu</span>
                </a>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#0f172a] shadow-sm">
            {coverUrl ? (
              <div className="aspect-[16/10] w-full">
                <img src={coverUrl} alt={title} className="h-full w-full object-cover" />
              </div>
            ) : (
              <div className="flex aspect-[16/10] flex-col justify-between p-6 text-white">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {status}
                  </span>
                </div>
                <div className="my-auto py-3">
                  <div className="font-mono text-[11px] text-blue-400">{metaParts.join(' · ')}</div>
                  <div className="mt-1 text-[24px] font-semibold tracking-tight text-white">{title}</div>
                  {features.length > 0 && (
                    <ul className="mt-3 space-y-1.5 text-[13px] text-slate-300">
                      {features.slice(0, 3).map((f, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
                          <span className="truncate">{f}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px] text-slate-400">
                  <span>keskindev.com</span>
                  <span>{isGame ? 'Seyir Games' : 'KeskinDev'}</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Description & Features */}
        {(fullDesc || features.length > 0 || techStack.length > 0) && (
          <section className="mt-16 grid gap-10 border-t border-ink/10 pt-12 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <h2 className="text-[24px] font-semibold">Genel bakış</h2>
              <div className="mt-4 space-y-4 text-[16px] leading-[1.7] text-ink-2">
                {(fullDesc || shortDesc || '').split(/\n\n+/).map((p, i) => (
                  <p key={i}>{p.trim()}</p>
                ))}
              </div>
            </div>

            <div className="space-y-8">
              {features.length > 0 && (
                <div className="rounded-2xl border border-ink/10 bg-card p-6">
                  <h3 className="text-[18px] font-semibold">Öne çıkan özellikler</h3>
                  <ul className="mt-4 space-y-2.5 text-[15px] text-ink-2">
                    {features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-ink" strokeWidth={2} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {techStack.length > 0 && (
                <div>
                  <h3 className="text-[14px] font-medium text-ink-muted">Teknolojiler</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {techStack.map((t) => (
                      <span key={t} className="rounded-[6px] border border-ink/10 bg-card px-2.5 py-1 font-mono text-[12px] text-ink-2">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Gallery */}
        {gallery.length > 0 && (
          <section className="mt-16 border-t border-ink/10 pt-12">
            <h2 className="mb-6 text-[24px] font-semibold">Ekran görüntüleri</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightbox(url)}
                  className="group cursor-pointer overflow-hidden rounded-xl border border-ink/15 bg-card"
                >
                  <img
                    src={url}
                    alt={`${title} görsel ${idx + 1}`}
                    loading="lazy"
                    className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Trailer Video */}
        {videoYtId && (
          <section className="mt-16 border-t border-ink/10 pt-12">
            <h2 className="mb-6 text-[24px] font-semibold">Tanıtım videosu</h2>
            <iframe
              className="aspect-video w-full max-w-4xl rounded-2xl border-2 border-ink bg-ink"
              src={`https://www.youtube-nocookie.com/embed/${videoYtId}`}
              title={`${title} tanıtım videosu`}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </section>
        )}
      </main>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox('')}
          className="fixed inset-0 z-50 grid place-items-center bg-ink/85 p-4"
        >
          <button
            type="button"
            onClick={() => setLightbox('')}
            aria-label="Kapat"
            className="absolute right-5 top-5 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-paper text-ink"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
          <img src={lightbox} alt={title} className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain" />
        </div>
      )}

      <Footer copyright={settings?.footer?.copyright} address={settings?.contact?.address} />
    </div>
  );
}
