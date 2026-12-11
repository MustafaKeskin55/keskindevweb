import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Code2,
  ExternalLink,
  Gamepad2,
  Play,
  Send,
  Smartphone,
  Video
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Reveal from '../components/Reveal';
import GameCard from '../components/GameCard';
import NumberTicker from '../components/NumberTicker';
import { DEFAULT_YOUTUBE, publicGet, publicPost, safeUrl, ytId } from '../lib/api';
import { MOBILE_APPS, WEB_SITES } from '../lib/projects';

const SOCIAL_META = [
  { key: 'youtube', label: 'YouTube', Icon: Play },
  { key: 'instagram', label: 'Instagram', Icon: Camera },
  { key: 'tiktok', label: 'TikTok', Icon: Video },
  { key: 'twitter', label: 'X', Icon: ExternalLink },
  { key: 'github', label: 'GitHub', Icon: Code2 },
  { key: 'linkedin', label: 'LinkedIn', Icon: ExternalLink },
  { key: 'playStore', label: 'Google Play', Icon: Smartphone }
];

export default function HomePage() {
  const [settings, setSettings] = useState(null);
  const [games, setGames] = useState(null);
  const [videos, setVideos] = useState(null);
  const [apps, setApps] = useState(null);
  const [blogs, setBlogs] = useState(null);

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [activeSiteIdx, setActiveSiteIdx] = useState(0);

  useEffect(() => {
    publicGet('/api/public/settings').then((d) => d && setSettings(d));
    publicGet('/api/public/games').then((d) => setGames(d || []));
    publicGet('/api/public/videos').then((d) => setVideos(d || []));
    publicGet('/api/public/apps').then((d) => setApps(d || []));
    publicGet('/api/public/blogs').then((d) => setBlogs(d || []));
  }, []);

  const home = settings?.home || {};
  const social = settings?.social || {};
  const contact = settings?.contact || {};
  const youtubeUrl = safeUrl(social.youtube) || DEFAULT_YOUTUBE;

  const activeSocials = useMemo(
    () => SOCIAL_META.filter((item) => safeUrl(social[item.key])),
    [social]
  );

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

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setNotice({ type: '', text: '' });
    try {
      await publicPost('/api/public/contact', form);
      setForm({ name: '', email: '', subject: '', message: '' });
      setNotice({ type: 'ok', text: 'Mesajınız iletildi, en kısa sürede dönüş yapılacaktır' });
    } catch (err) {
      setNotice({ type: 'err', text: err.message || 'Mesaj gönderilemedi' });
    } finally {
      setSending(false);
    }
  }

  const indexStrip = [
    { num: 2, suffix: '+', label: 'Oyun Projesi', note: 'Ada Medeniyeti · Masalya', to: '/oyunlar' },
    { num: mergedApps.length, suffix: '', label: 'Mobil Uygulama', note: 'TİCKO · Mümin Pusulası', to: '/uygulamalar' },
    { num: WEB_SITES.length, suffix: '', label: 'Canlı Web Sistemi', note: 'Cloudflare kenar ağı', to: '/web-siteleri' },
    { num: 100, suffix: '%', label: 'Kendi Altyapımız', note: 'Seyir Games & KeskinDev', to: '/blog' }
  ];

  const activeSite = WEB_SITES[activeSiteIdx] || WEB_SITES[0];

  const featuredVideo = videos && videos.length > 0 ? videos[0] : null;
  const featuredYtId = featuredVideo ? ytId(featuredVideo.url) : '';
  const sideVideos = videos ? videos.slice(featuredYtId ? 1 : 0, 5) : [];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f6f5f2] text-[#111214]">
      <Navbar youtubeUrl={youtubeUrl} />

      <main>
        {/* Multi-Discipline Tech & Product Studio Hero */}
        <section
          className="relative overflow-hidden bg-[#0e0f12] text-white"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '28px 28px'
          }}
        >
          <div className="relative mx-auto flex min-h-[560px] max-w-[1200px] flex-col justify-between px-4 pb-10 pt-14 sm:px-6 sm:pt-20 lg:min-h-[620px]">
            <div className="grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="max-w-[38rem] animate-rise">
                <p className="inline-flex items-center gap-2 font-mono text-[12px] text-white/70">
                  <span className="h-2 w-2 rounded-full bg-[#e85d2a]" aria-hidden="true" />
                  <span>KeskinDev · Yazılım &amp; Teknoloji</span>
                </p>

                <h1 className="mt-5 text-[36px] font-medium leading-[1.06] tracking-[-0.03em] text-white sm:text-[52px] lg:text-[62px]">
                  Mobil, web, otomasyon ve{' '}
                  <span className="font-editorial font-normal text-[#f4ede4]">oyun teknolojileri</span>
                </h1>

                <p className="mt-5 max-w-[34rem] text-[16px] leading-[1.6] text-white/75 sm:text-[18px]">
                  Fikirden canlı ürüne: mobil uygulamalar, bulut tabanlı web sistemleri, kurumsal otomasyonlar ve Seyir Games oyunları geliştiriyoruz.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    to="/uygulamalar"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#e85d2a] px-6 text-[15px] font-medium text-white transition-colors hover:bg-[#cf4d1f] sm:w-auto"
                  >
                    <span>Projeleri incele</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </Link>
                  <a
                    href="#iletisim"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 text-[15px] font-medium text-white transition-colors hover:border-white/30 hover:bg-white/10 sm:w-auto"
                  >
                    <span>İletişime geç</span>
                  </a>
                </div>
              </div>

              {/* 3 Balanced Discipline Cards: Mobil, Web/Otomasyon, Oyun */}
              <div className="animate-rise hidden gap-3 sm:grid sm:grid-cols-3 lg:justify-self-end" style={{ animationDelay: '90ms' }}>
                <Link
                  to="/proje/ticko"
                  className="group flex flex-col justify-between rounded-xl border border-white/15 bg-[#16181d] p-4 transition-[transform,border-color] duration-200 hover:-translate-y-1.5 hover:border-[#e85d2a]/80"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Mobil
                  </span>
                  <div className="mt-8">
                    <div className="text-[15px] font-medium text-white group-hover:text-[#e85d2a]">TİCKO</div>
                    <div className="mt-1 text-[12px] leading-snug text-white/60">Co-Focus odaları, notlar &amp; alarmlar</div>
                  </div>
                </Link>

                <Link
                  to="/web-siteleri"
                  className="group flex flex-col justify-between rounded-xl border border-white/15 bg-[#16181d] p-4 transition-[transform,border-color] duration-200 hover:-translate-y-1.5 hover:border-[#e85d2a]/80"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Web &amp; SaaS
                  </span>
                  <div className="mt-8">
                    <div className="text-[15px] font-medium text-white group-hover:text-[#e85d2a]">Site Yönetimi &amp; Stokbi</div>
                    <div className="mt-1 text-[12px] leading-snug text-white/60">Bulut otomasyon ve canlı portallar</div>
                  </div>
                </Link>

                <Link
                  to="/oyun/ada-medeniyeti"
                  className="group flex flex-col justify-between rounded-xl border border-white/15 bg-[#16181d] p-4 transition-[transform,border-color] duration-200 hover:-translate-y-1.5 hover:border-[#e85d2a]/80"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#e85d2a]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#e85d2a]" />
                    Seyir Games
                  </span>
                  <div className="mt-8">
                    <div className="text-[15px] font-medium text-white group-hover:text-[#e85d2a]">Ada Medeniyeti</div>
                    <div className="mt-1 text-[12px] leading-snug text-white/60">Web ve mobil oyun stüdyosu</div>
                  </div>
                </Link>
              </div>
            </div>

            {/* Bottom 4-column Live Animated Ticker Strip */}
            <div className="mt-12 grid grid-cols-2 border-t border-white/15 pt-6 sm:grid-cols-4">
              {indexStrip.map((item, idx) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`group flex flex-col gap-0.5 py-2 transition-colors ${
                    idx > 0 ? 'sm:border-l sm:border-white/10 sm:pl-6' : ''
                  } ${idx < 3 ? 'pr-4' : ''}`}
                >
                  <span className="text-[26px] font-medium leading-none tracking-tight text-white group-hover:text-[#e85d2a]">
                    <NumberTicker value={item.num} suffix={item.suffix} />
                  </span>
                  <span className="mt-1.5 text-[14px] font-medium text-white/90">{item.label}</span>
                  <span className="text-[12px] text-white/50">{item.note}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Live Studio Ecosystem Marquee */}
        <div className="overflow-hidden border-b border-black/[0.08] bg-white py-3.5" aria-hidden="true">
          <div className="marquee-track items-center gap-8 font-mono text-[12px] text-[#52525b]">
            {[
              'Seyir Games',
              'Ada Medeniyeti',
              'Masalya',
              'TİCKO',
              'Mümin Pusulası',
              'Proje Odak',
              'Stokbi',
              'Site Yönetimi',
              'Organik Tarım',
              'Seyir Games',
              'Ada Medeniyeti',
              'Masalya',
              'TİCKO',
              'Mümin Pusulası',
              'Proje Odak',
              'Stokbi',
              'Site Yönetimi',
              'Organik Tarım'
            ].map((item, i) => (
              <span key={i} className="inline-flex shrink-0 items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-[#e85d2a]" />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>

        {/* 01 · Oyunlar (Asymmetric Showcase) */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <Reveal>
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-black/[0.08] pb-6">
                <div>
                  <span className="font-mono text-[12px] text-[#71717a]">01 · Seyir Games</span>
                  <h2 className="mt-1.5 text-[30px] font-medium tracking-[-0.025em] sm:text-[38px]">
                    Oyunlarımız
                  </h2>
                </div>
                <Link
                  to="/oyunlar"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#111214] hover:text-[#e85d2a]"
                >
                  <span>Tüm oyunlar</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>
            </Reveal>

            {games === null ? (
              <p className="text-[#71717a]">Yükleniyor</p>
            ) : (
              <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
                {games.slice(0, 2).map((g, i) => (
                  <GameCard key={g.id} game={g} featured={false} index={i} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 02 · Mobil Uygulamalar (2x2 Editorial Grid) */}
        <section className="border-t border-black/[0.08] bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <Reveal>
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-black/[0.08] pb-6">
                <div>
                  <span className="font-mono text-[12px] text-[#71717a]">02 · Mobil ürünler</span>
                  <h2 className="mt-1.5 text-[30px] font-medium tracking-[-0.025em] sm:text-[38px]">
                    Mobil Uygulamalar
                  </h2>
                </div>
                <Link
                  to="/uygulamalar"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#111214] hover:text-[#e85d2a]"
                >
                  <span>Tüm uygulamalar</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>
            </Reveal>

            <div className="grid gap-6 md:grid-cols-2">
              {mergedApps.slice(0, 4).map((a, idx) => {
                const detailHref = `/proje/${encodeURIComponent(a.slug || a.id)}`;
                return (
                  <Link
                    key={a.id}
                    to={detailHref}
                    className="card-lift group flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-[#f6f5f2] p-6 hover:border-black/20 sm:p-7"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 font-mono text-[12px] text-[#71717a]">
                        <span className="tabular-nums">0{idx + 1} · {a.category}</span>
                        <span className="inline-flex items-center gap-1.5 text-[#52525b]">
                          <span className={`h-1.5 w-1.5 rounded-full ${(a.status || 'Yayında') === 'Yayında' ? 'bg-emerald-600' : 'bg-amber-500'}`} />
                          {a.status || 'Yayında'}
                        </span>
                      </div>
                      <h3 className="mt-4 text-[24px] font-medium tracking-[-0.02em] text-[#111214] group-hover:text-[#e85d2a]">
                        {a.name}
                      </h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-[#52525b]">
                        {a.highlight || a.shortDescription}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-black/[0.08] pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(a.platforms || []).map((p) => (
                          <span key={p} className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-[#52525b]">
                            {p}
                          </span>
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#111214] group-hover:text-[#e85d2a]">
                        <span>İncele</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 03 · Web Sitelerimiz (Interactive Live Site Switcher) */}
        <section className="border-t border-black/[0.08] bg-[#f6f5f2] py-16 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <Reveal>
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="font-mono text-[12px] text-[#71717a]">03 · Canlı sistemler</span>
                  <h2 className="mt-1.5 text-[30px] font-medium tracking-[-0.025em] sm:text-[38px]">
                    Web Sitelerimiz
                  </h2>
                </div>
                <Link
                  to="/web-siteleri"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#111214] hover:text-[#e85d2a]"
                >
                  <span>Tüm canlı önizlemeler</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>
            </Reveal>

            <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
              {/* Left: Interactive Selector List */}
              <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
                {WEB_SITES.map((site, idx) => {
                  const isActive = idx === activeSiteIdx;
                  return (
                    <button
                      key={site.id}
                      type="button"
                      onClick={() => setActiveSiteIdx(idx)}
                      onMouseEnter={() => setActiveSiteIdx(idx)}
                      className={`group flex w-full cursor-pointer items-center justify-between gap-4 px-3 py-4 text-left transition-colors ${
                        isActive ? 'bg-white' : 'hover:bg-black/[0.02]'
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3.5">
                        <span className={`mt-1 font-mono text-[12px] tabular-nums ${isActive ? 'text-[#e85d2a]' : 'text-[#71717a]'}`}>
                          0{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className={`text-[17px] font-medium ${isActive ? 'text-[#111214]' : 'text-[#52525b] group-hover:text-[#111214]'}`}>
                            {site.name}
                          </div>
                          <div className="mt-0.5 truncate font-mono text-[12px] text-[#71717a]">
                            {site.module} · {site.displayDomain}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full transition-colors ${
                          isActive ? 'bg-[#e85d2a]' : 'bg-black/15'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Right: Live Browser Viewport */}
              <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
                <div className="flex items-center justify-between gap-3 border-b border-black/[0.08] bg-[#f6f5f2] px-4 py-2.5">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
                    <span className="ml-2 truncate font-mono text-[11px] text-[#52525b]">
                      {activeSite.displayDomain}
                    </span>
                  </div>
                  <a
                    href={activeSite.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#e85d2a] px-2.5 py-1 text-[12px] font-medium text-white hover:bg-[#cf4d1f]"
                  >
                    <span>Siteyi aç</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </a>
                </div>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0e0f12]">
                  <iframe
                    key={activeSite.id}
                    src={activeSite.url}
                    title={`${activeSite.name} canlı önizleme`}
                    loading="lazy"
                    sandbox="allow-scripts allow-same-origin"
                    className="pointer-events-none absolute left-0 top-0 h-[800px] w-[1280px] origin-top-left scale-[0.46] border-0 bg-white sm:scale-[0.48]"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 04 · Son Videolar (Deep Charcoal Asymmetric Split) */}
        <section className="bg-[#0e0f12] py-16 text-white sm:py-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <Reveal>
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                  <span className="font-mono text-[12px] text-[#e85d2a]">04 · YouTube ve medya</span>
                  <h2 className="mt-1.5 text-[30px] font-medium tracking-[-0.025em] text-white sm:text-[38px]">
                    Son Videolar
                  </h2>
                </div>
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-white/80 hover:text-[#e85d2a]"
                >
                  <span>YouTube kanalı</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </a>
              </div>
            </Reveal>

            {videos === null ? (
              <p className="text-white/50">Yükleniyor</p>
            ) : videos.length === 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-white/10 bg-[#181a1f] p-8">
                <div>
                  <h3 className="text-[20px] font-medium text-white">YouTube kanalımızda yayındayız</h3>
                  <p className="mt-1 text-white/60">Oyun geliştirme, yazılım ve dijital içerik videoları kanalımızda</p>
                </div>
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#e85d2a] px-5 text-[14px] font-medium text-white hover:bg-[#cf4d1f]"
                >
                  <Play className="h-4 w-4 fill-current" strokeWidth={1.75} />
                  <span>Kanala git</span>
                </a>
              </div>
            ) : (
              <div className="grid gap-8 lg:grid-cols-[1.35fr_0.95fr]">
                {featuredYtId && featuredVideo && (
                  <div className="flex flex-col gap-3">
                    <iframe
                      className="aspect-video w-full rounded-2xl border border-white/10 bg-black"
                      src={`https://www.youtube-nocookie.com/embed/${featuredYtId}`}
                      title={featuredVideo.title}
                      loading="lazy"
                      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                    <div className="mt-1 flex items-center gap-2 font-mono text-[12px] text-white/50">
                      <span>{featuredVideo.platform || 'YouTube'}</span>
                      {featuredVideo.published_at && <span>· {featuredVideo.published_at}</span>}
                    </div>
                    <h3 className="text-[22px] font-medium leading-snug text-white">{featuredVideo.title}</h3>
                  </div>
                )}

                <div className="flex flex-col divide-y divide-white/10 border-t border-white/10 lg:border-t-0">
                  {sideVideos.map((v) => {
                    const id = ytId(v.url);
                    const thumb = safeUrl(v.thumbnail_url) || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '');
                    return (
                      <a
                        key={v.id}
                        href={safeUrl(v.url) || youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-4 py-4 first:pt-0"
                      >
                        <div className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#181a1f]">
                          {thumb && (
                            <img
                              src={thumb}
                              alt={v.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          )}
                          <span className="absolute bottom-1.5 right-1.5 grid h-6 w-7 place-items-center rounded bg-[#e85d2a] text-white">
                            <Play className="h-3 w-3 fill-current" strokeWidth={1.75} />
                          </span>
                        </div>
                        <div className="min-w-0">
                          <h4 className="line-clamp-2 text-[15px] font-medium leading-snug text-white group-hover:text-[#e85d2a]">
                            {v.title}
                          </h4>
                          <span className="mt-1.5 block font-mono text-[11px] text-white/50">
                            {[v.platform || 'YouTube', v.published_at].filter(Boolean).join(' · ')}
                          </span>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 05 · Geliştirme Notları */}
        {blogs && blogs.length > 0 && (
          <section className="bg-white py-16 sm:py-24">
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-black/[0.08] pb-6">
                <div>
                  <span className="font-mono text-[12px] text-[#71717a]">05 · Blog</span>
                  <h2 className="mt-1.5 text-[30px] font-medium tracking-[-0.025em] sm:text-[38px]">
                    Geliştirme Notları
                  </h2>
                </div>
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#111214] hover:text-[#e85d2a]"
                >
                  <span>Tüm yazılar</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>

              <div className="grid border-b border-black/[0.08] md:grid-cols-3">
                {blogs.slice(0, 3).map((p, idx) => (
                  <Link
                    key={p.id}
                    to={`/blog#${encodeURIComponent(p.slug)}`}
                    className={`group flex flex-col gap-2.5 py-6 ${
                      idx > 0 ? 'border-t border-black/[0.08] md:border-l md:border-t-0 md:pl-7' : ''
                    } ${idx < 2 ? 'md:pr-7' : ''}`}
                  >
                    <span className="font-mono text-[12px] text-[#71717a]">
                      {p.category} · {p.date}
                    </span>
                    <h3 className="text-[19px] font-medium leading-snug text-[#111214] group-hover:text-[#e85d2a]">
                      {p.title}
                    </h3>
                    <p className="text-[14px] leading-relaxed text-[#52525b]">{p.summary}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Contact */}
        <section id="iletisim" className="border-t border-black/[0.08] bg-[#f6f5f2] py-16 sm:py-24">
          <div className="mx-auto grid max-w-[1200px] items-start gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
            <div>
              <span className="font-mono text-[12px] text-[#71717a]">İletişim</span>
              <h2 className="mt-1.5 text-[30px] font-medium tracking-[-0.025em] sm:text-[38px]">
                Projeniz veya iş birliği için ulaşın
              </h2>
              <p className="mt-4 max-w-[34rem] text-[16px] leading-relaxed text-[#52525b]">
                Oyun geliştirme, mobil yazılım, otomasyon sistemleri veya dijital içerik iş birlikleri için doğrudan mesaj gönderebilirsiniz.
              </p>

              <ul className="mt-8 space-y-3 text-[15px]">
                <li className="grid grid-cols-[80px_1fr] gap-3">
                  <span className="text-[#71717a]">E-posta</span>
                  <a
                    href={`mailto:${contact.email || 'iletisim@keskindev.com'}`}
                    className="font-medium text-[#111214] hover:text-[#e85d2a]"
                  >
                    {contact.email || 'iletisim@keskindev.com'}
                  </a>
                </li>
                <li className="grid grid-cols-[80px_1fr] gap-3">
                  <span className="text-[#71717a]">Konum</span>
                  <span className="text-[#52525b]">{contact.address || 'Türkiye'}</span>
                </li>
              </ul>

              {activeSocials.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {activeSocials.map(({ key, label, Icon }) => (
                    <a
                      key={key}
                      href={safeUrl(social[key])}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-black/10 bg-white px-3 text-[13px] font-medium text-[#111214] transition-colors hover:border-black/30"
                    >
                      <Icon className="h-4 w-4 text-[#71717a]" strokeWidth={1.75} />
                      <span>{label}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid gap-4 rounded-2xl border border-black/[0.08] bg-white p-7"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-[13px] font-medium text-[#52525b]">
                  <span>Adınız</span>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-10 rounded-lg border border-black/15 bg-white px-3 text-[15px] text-[#111214] focus:border-[#e85d2a] focus:outline-none"
                  />
                </label>
                <label className="grid gap-1.5 text-[13px] font-medium text-[#52525b]">
                  <span>E-posta</span>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="h-10 rounded-lg border border-black/15 bg-white px-3 text-[15px] text-[#111214] focus:border-[#e85d2a] focus:outline-none"
                  />
                </label>
              </div>
              <div className="grid gap-1.5">
                <span className="text-[13px] font-medium text-[#52525b]">Hızlı konu seç</span>
                <div className="flex flex-wrap gap-2">
                  {['Oyun / İçerik', 'Web / SaaS', 'Mobil Uygulama', 'İş Birliği'].map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, subject: topic }))}
                      className={`h-8 cursor-pointer rounded-lg border px-3 text-[12px] font-medium transition-colors ${
                        form.subject === topic
                          ? 'border-[#e85d2a] bg-[#e85d2a]/10 text-[#cf4d1f]'
                          : 'border-black/10 bg-[#f6f5f2] text-[#52525b] hover:border-black/30'
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
              <label className="grid gap-1.5 text-[13px] font-medium text-[#52525b]">
                <span>Konu</span>
                <input
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Oyun, yazılım veya iş birliği"
                  className="h-10 rounded-lg border border-black/15 bg-white px-3 text-[15px] text-[#111214] focus:border-[#e85d2a] focus:outline-none"
                />
              </label>
              <label className="grid gap-1.5 text-[13px] font-medium text-[#52525b]">
                <span>Mesaj</span>
                <textarea
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="resize-y rounded-lg border border-black/15 bg-white p-3 text-[15px] text-[#111214] focus:border-[#e85d2a] focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={sending}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#e85d2a] px-5 text-[15px] font-medium text-white transition-colors hover:bg-[#cf4d1f] disabled:opacity-60"
              >
                <Send className="h-4 w-4" strokeWidth={1.75} />
                <span>{sending ? 'Gönderiliyor' : 'Gönder'}</span>
              </button>
              {notice.text && (
                <p
                  role="status"
                  className={`text-[14px] ${notice.type === 'ok' ? 'text-emerald-700' : 'text-red-600'}`}
                >
                  {notice.text}
                </p>
              )}
            </form>
          </div>
        </section>
      </main>

      <Footer copyright={settings?.footer?.copyright} address={contact.address} />
    </div>
  );
}
