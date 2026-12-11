import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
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
import MiniGame from '../components/MiniGame';
import { DEFAULT_YOUTUBE, publicGet, publicPost, safeUrl, ytId } from '../lib/api';

const COVER_COLORS = ['#7cc4ff', '#ffc53d', '#ff8a65', '#8bd17c', '#c9a7ff', '#ffd6e0'];

const WEB_PROJECTS = [
  {
    id: 'mumin-pusulasi',
    slug: 'mumin-pusulasi',
    name: 'Mümin Pusulası',
    category: 'Mobil & Web',
    shortDescription: 'Ezan vakitleri, kıble pusulası ve masaüstü widget destekli mobil ve web platformu.',
    platforms: ['Android', 'Web'],
    links: {
      webDemo: 'https://muminpusulasi.keskindev.com/',
      playStore: 'https://play.google.com/store/apps/details?id=com.muminpusulasi.app'
    }
  },
  {
    id: 'ticko',
    slug: 'ticko',
    name: 'TICKO',
    category: 'Üretkenlik',
    shortDescription: 'Odaklanma zamanlayıcısı, Co-Focus odaları, alarmlar, notlar ve başarımlar sunan üretkenlik uygulaması.',
    platforms: ['Android', 'iOS', 'Web'],
    links: {
      webDemo: 'https://ticko.keskindev.com/'
    }
  },
  {
    id: 'site-yonetimi',
    slug: 'site-yonetimi',
    name: 'Site Yönetimi',
    category: 'SaaS & Otomasyon',
    shortDescription: 'Apartman ve site aidat tahsilatı, kasa takibi, duyuru ve dijital yönetim otomasyonu.',
    platforms: ['Web', 'Mobil'],
    links: {
      webDemo: 'https://siteyonetim.keskindev.com/'
    }
  },
  {
    id: 'organik-tarim',
    slug: 'organik-tarim',
    name: 'Organik Tarım',
    category: 'Web Platformu',
    shortDescription: 'Tarım ve organik ürün süreçleri için geliştirilmiş modern dijital web platformu.',
    platforms: ['Web'],
    links: {
      webDemo: 'https://projectorganiktarim.keskindev.com/'
    }
  },
  {
    id: 'stokbi',
    slug: 'stokbi',
    name: 'Stokbi',
    category: 'Stok & Otomasyon',
    shortDescription: 'İşletmeler için hızlı stok, envanter ve ürün takip web uygulaması.',
    platforms: ['Web'],
    links: {
      webDemo: 'https://stokbi-web.mustafakeskin2655.workers.dev/'
    }
  }
];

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
  const [genre, setGenre] = useState('Tümü');

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });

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

  const genres = useMemo(() => {
    if (!games) return ['Tümü'];
    return ['Tümü', ...new Set(games.map((g) => g.genre).filter(Boolean))];
  }, [games]);

  const visibleGames = useMemo(() => {
    if (!games) return [];
    return genre === 'Tümü' ? games : games.filter((g) => g.genre === genre);
  }, [games, genre]);

  const activeSocials = useMemo(
    () => SOCIAL_META.filter((item) => safeUrl(social[item.key])),
    [social]
  );

  const mergedApps = useMemo(() => {
    const byKey = new Map();
    WEB_PROJECTS.forEach((p) => byKey.set(p.slug, p));
    (apps || []).forEach((a) => {
      const key = (a.slug || a.id || '').toLowerCase();
      const base = byKey.get(key);
      if (base) {
        byKey.set(key, {
          ...base,
          ...a,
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

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar youtubeUrl={youtubeUrl} />

      <main>
        {/* Hero */}
        <section className="py-12 md:py-16 lg:py-20">
          <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-6 lg:min-h-[calc(100vh-14rem)] lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            <div className="animate-rise">
              <p className="mb-5 inline-flex items-center gap-2 font-mono text-[12px] text-ink-2">
                <span className="h-2 w-2 rounded-full bg-yt" aria-hidden="true" />
                <span>KeskinDev · Seyir Games</span>
              </p>
              <h1 className="max-w-[14ch] text-[40px] font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[52px] lg:text-[64px]">
                {home.title || 'Oyun, yazılım ve dijital ürün stüdyosu'}
              </h1>
              <p className="mt-5 max-w-[36rem] text-[18px] leading-[1.55] text-ink-2 sm:text-[19px]">
                {home.subtitle ||
                  'Seyir Games çatısında web ve mobil oyunlar, KeskinDev tarafında ise mobil uygulamalar, otomasyon sistemleri ve dijital içerikler geliştiriyoruz.'}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#oyunlar"
                  className="sticker sticker-hover inline-flex h-12 items-center gap-2 rounded-[10px] border-2 border-ink bg-sun px-5 text-[16px] font-medium text-ink"
                >
                  <Gamepad2 className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  <span>{home.ctaText || 'Projeleri incele'}</span>
                </a>
                <a
                  href="#iletisim"
                  className="inline-flex h-12 items-center gap-2 rounded-[10px] border-2 border-ink bg-transparent px-5 text-[16px] font-medium text-ink transition-colors duration-150 hover:bg-paper-alt"
                >
                  <span>İletişime geç</span>
                </a>
              </div>
            </div>

            <div className="animate-rise" style={{ animationDelay: '60ms' }}>
              <MiniGame />
            </div>
          </div>
        </section>

        {/* Games */}
        <section id="oyunlar" className="py-16 md:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] md:text-[36px]">
                  Oyunlar
                </h2>
                <p className="mt-2 text-ink-muted">Seyir Games stüdyosunda geliştirilen web ve mobil oyunlar</p>
              </div>
              {genres.length > 2 && (
                <div className="flex flex-wrap gap-2">
                  {genres.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGenre(g)}
                      className={`h-9 cursor-pointer rounded-[10px] border px-3.5 text-[14px] transition-colors duration-150 ${
                        genre === g
                          ? 'border-ink bg-ink text-paper'
                          : 'border-ink/10 bg-card text-ink hover:border-ink'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {games === null ? (
              <p className="py-12 text-ink-muted">Oyunlar yükleniyor</p>
            ) : visibleGames.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-ink/15 px-6 py-12 text-center">
                <h3 className="text-[20px] font-semibold">İlk oyun yolda</h3>
                <p className="mt-2 text-ink-2">
                  Seyir Games&apos;in ilk oyunu hazırlanıyor. Yapım sürecini YouTube kanalında takip edebilirsin.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {visibleGames.map((g, i) => {
                  const color = g.cover_color || COVER_COLORS[i % COVER_COLORS.length];
                  const cover = safeUrl(g.cover_url);
                  const play = safeUrl(g.play_url);
                  const store = safeUrl(g.store_url);
                  const video = safeUrl(g.video_url);
                  const featured = Boolean(g.is_featured) && genre === 'Tümü' && i === 0;

                  return (
                    <article
                      key={g.id}
                      className={`sticker sticker-hover flex flex-col overflow-hidden rounded-2xl border-2 border-ink bg-card ${
                        featured ? 'md:col-span-2 md:flex-row' : ''
                      }`}
                    >
                      <div
                        className={`relative overflow-hidden ${
                          featured
                            ? 'aspect-[16/10] border-b-2 border-ink md:aspect-auto md:min-h-[280px] md:flex-[1.3] md:border-b-0 md:border-r-2'
                            : 'aspect-[16/10] border-b-2 border-ink'
                        }`}
                        style={{ backgroundColor: color }}
                      >
                        {cover ? (
                          <img src={cover} alt={g.title} loading="lazy" className="h-full w-full object-cover" />
                        ) : (
                          <span className="grid h-full w-full place-items-center text-[88px] font-semibold tracking-[-0.04em] text-ink/85">
                            {(g.title || '?').charAt(0)}
                          </span>
                        )}
                        {g.status && (
                          <span className="absolute left-3 top-3 rounded-[6px] border-[1.5px] border-ink bg-card px-2 py-1 font-mono text-[12px] text-ink">
                            {g.status}
                          </span>
                        )}
                      </div>

                      <div className={`flex flex-1 flex-col gap-2 ${featured ? 'p-6 md:p-7' : 'p-5'}`}>
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[12px] text-ink-muted">
                          {[g.studio, g.genre, g.age_range].filter(Boolean).join(' · ')}
                        </div>
                        <h3 className={featured ? 'text-[26px] font-semibold leading-tight' : 'text-[20px] font-semibold leading-snug'}>
                          {g.title}
                        </h3>
                        <p className="text-[15px] text-ink-2">{g.short_description}</p>
                        <div className="mt-auto flex flex-wrap gap-2 pt-3">
                          {play && (
                            <a
                              href={play}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="sticker sticker-hover inline-flex h-10 items-center gap-1.5 rounded-[10px] border-2 border-ink bg-sun px-4 text-[15px] font-medium text-ink"
                            >
                              <Play className="h-4 w-4" strokeWidth={1.75} />
                              <span>Oyna</span>
                            </a>
                          )}
                          {store && (
                            <a
                              href={store}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-10 items-center rounded-[10px] border-2 border-ink px-4 text-[15px] font-medium text-ink transition-colors duration-150 hover:bg-paper-alt"
                            >
                              Mağaza
                            </a>
                          )}
                          {video && (
                            <a
                              href={video}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-10 items-center rounded-[10px] border-2 border-ink px-4 text-[15px] font-medium text-ink transition-colors duration-150 hover:bg-paper-alt"
                            >
                              Video
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Seyir Games Studio */}
        <section id="seyir" className="bg-ink py-16 text-paper md:py-24">
          <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-6 lg:grid-cols-[260px_1fr] lg:gap-16">
            <div className="grid h-40 w-40 -rotate-6 place-items-center rounded-full bg-sun md:h-56 md:w-56">
              {safeUrl(home.studioLogo) ? (
                <img src={home.studioLogo} alt={home.studioName || 'Seyir Games'} className="h-[70%] w-[70%] object-contain" />
              ) : (
                <svg viewBox="0 0 120 120" className="h-[72%] w-[72%]" aria-hidden="true">
                  <circle cx="60" cy="60" r="56" fill="#1f1b16" />
                  <path d="M28 74c10-18 22-26 32-26s22 8 32 26" stroke="#ffc53d" strokeWidth="8" fill="none" strokeLinecap="round" />
                  <circle cx="60" cy="42" r="8" fill="#ffc53d" />
                  <path d="M20 84h80" stroke="#f7f4ee" strokeWidth="6" strokeLinecap="round" />
                </svg>
              )}
            </div>

            <div>
              <p className="mb-3 font-mono text-[12px] text-[#aaa398]">Oyun stüdyomuz</p>
              <h2 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] text-paper md:text-[36px]">
                {home.studioName || 'Seyir Games'}
              </h2>
              <p className="mt-4 max-w-[38rem] text-[18px] leading-[1.55] text-[#cfc8bc]">
                {home.studioText ||
                  'Seyir Games, KeskinDev bünyesinde çocuklar ve tüm oyuncular için hızlı, renkli ve her cihazdan erişilebilen web oyunları geliştiren oyun stüdyosudur.'}
              </p>
              <ul className="mt-10 grid gap-6 border-t border-paper/15 pt-6 sm:grid-cols-3">
                <li className="flex flex-col gap-1">
                  <span className="font-medium text-sun">Web &amp; Mobil Oyunlar</span>
                  <span className="text-[15px] text-[#aaa398]">Tarayıcıda anında açılan, akıcı oyun deneyimleri</span>
                </li>
                <li className="flex flex-col gap-1">
                  <span className="font-medium text-sun">Yazılım &amp; Otomasyon</span>
                  <span className="text-[15px] text-[#aaa398]">Mobil uygulamalar, SaaS ve kurumsal iş sistemleri</span>
                </li>
                <li className="flex flex-col gap-1">
                  <span className="font-medium text-sun">Dijital İçerik</span>
                  <span className="text-[15px] text-[#aaa398]">YouTube ve sosyal medyada aktif üretim ve paylaşım</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Videos */}
        <section id="videolar" className="py-16 md:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] md:text-[36px]">
                  Videolar
                </h2>
                <p className="mt-2 text-ink-muted">YouTube kanalımızdan oyun geliştirme, yazılım ve dijital içerik videoları</p>
              </div>
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border-b-2 border-sun pb-0.5 font-medium text-ink"
              >
                <span>YouTube kanalı</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </a>
            </div>

            {videos === null ? (
              <p className="py-12 text-ink-muted">Videolar yükleniyor</p>
            ) : videos.length === 0 ? (
              <div className="sticker flex flex-wrap items-center justify-between gap-6 rounded-2xl border-2 border-ink bg-card p-8">
                <div>
                  <h3 className="text-[20px] font-semibold">Yeni videolar kanalda</h3>
                  <p className="mt-1 text-ink-muted">Oyun yapım günlükleri ve denemeler YouTube kanalında yayınlanıyor</p>
                </div>
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sticker sticker-hover inline-flex h-12 items-center gap-2 rounded-[10px] border-2 border-ink bg-sun px-5 text-[16px] font-medium text-ink"
                >
                  <Play className="h-4 w-4 fill-yt text-yt" strokeWidth={1.75} />
                  <span>Kanala git</span>
                </a>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {videos.slice(0, 7).map((v, i) => {
                  const id = ytId(v.url);
                  const thumb = safeUrl(v.thumbnail_url) || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '');
                  const featured = i === 0 && Boolean(v.is_featured) && id;

                  if (featured) {
                    return (
                      <div key={v.id} className="flex flex-col gap-3 md:col-span-2 lg:row-span-2">
                        <iframe
                          className="aspect-video w-full rounded-xl border border-ink/10 bg-ink"
                          src={`https://www.youtube-nocookie.com/embed/${id}`}
                          title={v.title}
                          loading="lazy"
                          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                        <h3 className="text-[22px] font-semibold leading-snug">{v.title}</h3>
                        {v.description && <p className="text-ink-2">{v.description}</p>}
                      </div>
                    );
                  }

                  return (
                    <a
                      key={v.id}
                      href={safeUrl(v.url) || youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col gap-3"
                    >
                      <div className="relative aspect-video overflow-hidden rounded-xl border border-ink/10 bg-paper-alt">
                        {thumb && (
                          <img
                            src={thumb}
                            alt={v.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        )}
                        <span className="absolute bottom-3 left-3 grid h-8 w-11 place-items-center rounded-lg bg-yt text-white">
                          <Play className="h-4 w-4 fill-current" strokeWidth={1.75} />
                        </span>
                      </div>
                      <h3 className="text-[17px] font-semibold leading-snug">{v.title}</h3>
                      <span className="font-mono text-[12px] text-ink-muted">
                        {[v.platform, v.published_at].filter(Boolean).join(' · ')}
                      </span>
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Apps & Web Projects */}
        {mergedApps.length > 0 && (
          <section id="uygulamalar" className="bg-paper-alt py-16 md:py-24">
            <div className="mx-auto max-w-[1200px] px-6">
              <div className="mb-10">
                <h2 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] md:text-[36px]">
                  Uygulamalar ve Web Projeleri
                </h2>
                <p className="mt-2 text-ink-muted">KeskinDev tarafından geliştirilen mobil uygulamalar, web siteleri ve otomasyon yazılımları</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {mergedApps.map((a) => {
                  const web = safeUrl(a.links?.webDemo);
                  const play = safeUrl(a.links?.playStore);
                  const appStore = safeUrl(a.links?.appStore);
                  return (
                    <article key={a.id} className="flex flex-col gap-2 rounded-2xl border border-ink/10 bg-card p-6">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-[20px] font-semibold">{a.name}</h3>
                        <span className="font-mono text-[12px] text-ink-muted">{a.category}</span>
                      </div>
                      <p className="text-[15px] text-ink-2">{a.shortDescription || a.tagline}</p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {(a.platforms || []).map((p) => (
                          <span key={p} className="rounded-[6px] bg-paper-alt px-2 py-0.5 font-mono text-[12px] text-ink-2">
                            {p}
                          </span>
                        ))}
                      </div>
                      <div className="mt-auto flex flex-wrap items-center gap-4 pt-4">
                        {web && (
                          <a
                            href={web}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 border-b-2 border-sun pb-0.5 text-[15px] font-medium text-ink"
                          >
                            <span>Web sitesi</span>
                            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                          </a>
                        )}
                        {play && (
                          <a
                            href={play}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 border-b border-ink/25 pb-0.5 text-[14px] font-medium text-ink-2 hover:border-ink hover:text-ink"
                          >
                            <span>Google Play</span>
                          </a>
                        )}
                        {appStore && (
                          <a
                            href={appStore}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 border-b border-ink/25 pb-0.5 text-[14px] font-medium text-ink-2 hover:border-ink hover:text-ink"
                          >
                            <span>App Store</span>
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Blog preview */}
        {blogs && blogs.length > 0 && (
          <section id="blog" className="py-16 md:py-24">
            <div className="mx-auto max-w-[1200px] px-6">
              <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
                <div>
                  <h2 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] md:text-[36px]">
                    Blogdan
                  </h2>
                  <p className="mt-2 text-ink-muted">Geliştirme notları</p>
                </div>
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-1.5 border-b-2 border-sun pb-0.5 font-medium text-ink"
                >
                  <span>Tüm yazılar</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>

              <div className="grid border-t border-ink/10 lg:grid-cols-3">
                {blogs.slice(0, 3).map((p, idx) => (
                  <Link
                    key={p.id}
                    to={`/blog#${encodeURIComponent(p.slug)}`}
                    className={`group flex flex-col gap-2 border-b border-ink/10 py-6 ${
                      idx > 0 ? 'lg:border-l lg:border-ink/10 lg:pl-6' : ''
                    } ${idx < 2 ? 'lg:pr-6' : ''}`}
                  >
                    <span className="font-mono text-[12px] text-ink-muted">
                      {p.date} · {p.category}
                    </span>
                    <h3 className="text-[18px] font-semibold leading-snug decoration-sun decoration-[3px] underline-offset-4 group-hover:underline">
                      {p.title}
                    </h3>
                    <p className="text-[15px] text-ink-2">{p.summary}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Contact */}
        <section id="iletisim" className="bg-paper-alt py-16 md:py-24">
          <div className="mx-auto grid max-w-[1200px] items-start gap-12 px-6 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] md:text-[36px]">
                Projeniz veya iş birliği için ulaşın
              </h2>
              <p className="mt-4 max-w-[34rem] text-[18px] leading-[1.55] text-ink-2">
                Oyun geliştirme, mobil yazılım, otomasyon sistemleri veya dijital içerik iş birlikleri için doğrudan mesaj gönderebilirsiniz.
              </p>

              <ul className="mt-8 grid gap-3 text-[15px]">
                <li className="grid grid-cols-[80px_1fr] gap-3">
                  <span className="text-ink-muted">E-posta</span>
                  <a
                    href={`mailto:${contact.email || 'iletisim@keskindev.com'}`}
                    className="justify-self-start border-b border-ink/20 hover:border-ink"
                  >
                    {contact.email || 'iletisim@keskindev.com'}
                  </a>
                </li>
                <li className="grid grid-cols-[80px_1fr] gap-3">
                  <span className="text-ink-muted">Konum</span>
                  <span>{contact.address || 'Kayseri, Türkiye'}</span>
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
                      className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-ink/10 bg-card px-3 text-[14px] text-ink transition-colors duration-150 hover:border-ink"
                    >
                      <Icon className="h-4 w-4 text-ink-2" strokeWidth={1.75} />
                      <span>{label}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="sticker grid gap-4 rounded-2xl border-2 border-ink bg-card p-7"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-[14px] text-ink-2">
                  <span>Adın</span>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="rounded-[10px] border border-ink/20 bg-white px-3 py-2.5 text-[16px] text-ink focus:border-ink focus:outline-none"
                  />
                </label>
                <label className="grid gap-1.5 text-[14px] text-ink-2">
                  <span>E-posta</span>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="rounded-[10px] border border-ink/20 bg-white px-3 py-2.5 text-[16px] text-ink focus:border-ink focus:outline-none"
                  />
                </label>
              </div>
              <label className="grid gap-1.5 text-[14px] text-ink-2">
                <span>Konu</span>
                <input
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Oyun fikri, iş birliği"
                  className="rounded-[10px] border border-ink/20 bg-white px-3 py-2.5 text-[16px] text-ink focus:border-ink focus:outline-none"
                />
              </label>
              <label className="grid gap-1.5 text-[14px] text-ink-2">
                <span>Mesaj</span>
                <textarea
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="resize-y rounded-[10px] border border-ink/20 bg-white px-3 py-2.5 text-[16px] text-ink focus:border-ink focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={sending}
                className="sticker sticker-hover inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[10px] border-2 border-ink bg-sun px-5 text-[16px] font-medium text-ink disabled:opacity-60"
              >
                <Send className="h-4 w-4" strokeWidth={1.75} />
                <span>{sending ? 'Gönderiliyor' : 'Gönder'}</span>
              </button>
              {notice.text && (
                <p
                  role="status"
                  className={`text-[14px] ${notice.type === 'ok' ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}
                >
                  {notice.text}
                </p>
              )}
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink/10 py-8">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-6 px-6">
          <Link to="/" className="inline-flex items-center" aria-label="KeskinDev">
            <img src="/assets/logo.svg" alt="KeskinDev" className="h-8 w-auto" />
          </Link>
          <span className="mr-auto text-[14px] text-ink-muted">
            {settings?.footer?.copyright || '© 2026 KeskinDev'}
          </span>
          <nav className="flex gap-5 text-[14px] text-ink-2">
            <Link to="/blog" className="hover:text-ink">
              Blog
            </Link>
            <a href="/privacy" className="hover:text-ink">
              Gizlilik
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
