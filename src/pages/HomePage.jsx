import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Code2,
  ExternalLink,
  Gamepad2,
  Globe,
  Layers,
  Play,
  Send,
  Smartphone,
  Video
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { DEFAULT_YOUTUBE, publicGet, publicPost, safeUrl, ytId } from '../lib/api';
import { MOBILE_APPS, WEB_SITES } from '../lib/projects';

const COVER_BG = ['#dbeafe', '#e0f2fe', '#dcfce7', '#fef3c7', '#ede9fe'];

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

  const pillars = [
    {
      title: 'Web Oyunları',
      desc: 'Ada Medeniyeti ve tarayıcıda anında oynanan oyunlar',
      to: '/oyunlar',
      count: `${(games || []).filter((g) => (g.genre || '').toLowerCase().includes('web')).length || 1}+`,
      Icon: Gamepad2
    },
    {
      title: 'Seyir Games',
      desc: 'Masalya ve çocuklar için 2B / 3B mobil oyun stüdyomuz',
      to: '/oyunlar',
      count: 'Stüdyo',
      Icon: Layers
    },
    {
      title: 'Mobil Uygulamalar',
      desc: 'TİCKO, Mümin Pusulası, Proje Odak ve Stokbi',
      to: '/uygulamalar',
      count: `${mergedApps.length}`,
      Icon: Smartphone
    },
    {
      title: 'Web Sitelerimiz',
      desc: 'Yayında olan SaaS, otomasyon ve web platformları',
      to: '/web-siteleri',
      count: `${WEB_SITES.length}`,
      Icon: Globe
    }
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar youtubeUrl={youtubeUrl} />

      <main>
        {/* Hero */}
        <section className="border-b border-slate-200/80 bg-slate-50/70 py-16 md:py-24">
          <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div className="animate-rise">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 font-mono text-[12px] text-slate-600 shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-blue-600" aria-hidden="true" />
                <span>KeskinDev · Seyir Games</span>
              </div>
              <h1 className="mt-5 text-[40px] font-semibold leading-[1.06] tracking-[-0.03em] text-slate-900 sm:text-[52px] lg:text-[60px]">
                {home.title || 'Oyun, yazılım ve dijital ürün stüdyosu'}
              </h1>
              <p className="mt-5 max-w-[36rem] text-[18px] leading-[1.6] text-slate-600">
                {home.subtitle ||
                  'Seyir Games çatısında web ve mobil oyunlar, KeskinDev tarafında ise mobil uygulamalar, otomasyon sistemleri ve dijital içerikler geliştiriyoruz.'}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/oyunlar"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-blue-600 px-6 text-[15px] font-medium text-white shadow-xs transition-colors hover:bg-blue-700"
                >
                  <Gamepad2 className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  <span>Oyunları keşfet</span>
                </Link>
                <Link
                  to="/uygulamalar"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 text-[15px] font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
                >
                  <span>Mobil Uygulamalar</span>
                </Link>
              </div>
            </div>

            {/* Right: 4-pillar Studio Hub */}
            <div className="animate-rise grid gap-4 sm:grid-cols-2" style={{ animationDelay: '60ms' }}>
              {pillars.map(({ title, desc, to, count, Icon }) => (
                <Link
                  key={title}
                  to={to}
                  className="sticker-hover group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-900 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <span className="font-mono text-[12px] font-medium tabular-nums text-slate-500">
                      {count}
                    </span>
                  </div>
                  <div className="mt-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-[17px] font-semibold text-slate-900 group-hover:text-blue-600">
                        {title}
                      </h2>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600" strokeWidth={1.75} />
                    </div>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">{desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Games Preview */}
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[12px] font-medium text-blue-600">SEYİR GAMES</p>
                <h2 className="mt-1.5 text-[30px] font-semibold tracking-tight md:text-[36px]">
                  Oyunlarımız
                </h2>
                <p className="mt-2 text-slate-600">Web oyunları ve Seyir Games mobil oyun projeleri</p>
              </div>
              <Link
                to="/oyunlar"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-blue-600 hover:text-blue-700"
              >
                <span>Tüm oyunlar</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </div>

            {games === null ? (
              <p className="text-slate-500">Yükleniyor</p>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {games.slice(0, 3).map((g, i) => {
                  const cover = safeUrl(g.cover_url);
                  const play = safeUrl(g.play_url);
                  const detailHref = `/oyun/${encodeURIComponent(g.slug || g.id)}`;
                  return (
                    <article
                      key={g.id}
                      className="sticker-hover flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                    >
                      <Link
                        to={detailHref}
                        className="relative block aspect-[16/10] overflow-hidden"
                        style={{ backgroundColor: cover ? '#0f172a' : (g.cover_color || COVER_BG[i % COVER_BG.length]) }}
                      >
                        {cover ? (
                          <img src={cover} alt={g.title} loading="lazy" className="h-full w-full object-cover" />
                        ) : (
                          <span className="grid h-full w-full place-items-center text-[76px] font-semibold text-slate-900/75">
                            {(g.title || '?').charAt(0)}
                          </span>
                        )}
                        {g.status && (
                          <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-800 shadow-xs">
                            {g.status}
                          </span>
                        )}
                      </Link>
                      <div className="flex flex-1 flex-col gap-2 p-6">
                        <div className="font-mono text-[12px] text-slate-500">
                          {[g.studio || 'Seyir Games', g.genre, g.age_range].filter(Boolean).join(' · ')}
                        </div>
                        <Link to={detailHref} className="hover:text-blue-600">
                          <h3 className="text-[20px] font-semibold">{g.title}</h3>
                        </Link>
                        <p className="text-[14px] leading-relaxed text-slate-600">{g.short_description}</p>
                        <div className="mt-auto flex items-center gap-2.5 pt-4">
                          {play && (
                            <a
                              href={play}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-[13px] font-medium text-white hover:bg-blue-700"
                            >
                              <Play className="h-3.5 w-3.5 fill-current" strokeWidth={1.75} />
                              <span>Oyna</span>
                            </a>
                          )}
                          <Link
                            to={detailHref}
                            className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3.5 text-[13px] font-medium text-slate-700 hover:border-slate-400"
                          >
                            <span>İncele</span>
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Mobile Apps Preview */}
        <section className="border-y border-slate-200/80 bg-slate-50 py-16 md:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[12px] font-medium text-blue-600">MOBİL ÜRÜNLER</p>
                <h2 className="mt-1.5 text-[30px] font-semibold tracking-tight md:text-[36px]">
                  Mobil Uygulamalar
                </h2>
                <p className="mt-2 text-slate-600">TİCKO, Mümin Pusulası, Proje Odak ve Stokbi</p>
              </div>
              <Link
                to="/uygulamalar"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-blue-600 hover:text-blue-700"
              >
                <span>Tüm uygulamalar</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {mergedApps.slice(0, 4).map((a) => {
                const cover = safeUrl(a.coverUrl);
                const detailHref = `/proje/${encodeURIComponent(a.slug || a.id)}`;
                return (
                  <Link
                    key={a.id}
                    to={detailHref}
                    className="sticker-hover group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                  >
                    {cover && (
                      <div className="aspect-[16/9] overflow-hidden border-b border-slate-100 bg-slate-100">
                        <img src={cover} alt={a.name} loading="lazy" className="h-full w-full object-cover" />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col gap-2 p-5">
                      <span className="font-mono text-[11px] font-medium text-slate-500">{a.category}</span>
                      <h3 className="text-[19px] font-semibold text-slate-900 group-hover:text-blue-600">
                        {a.name}
                      </h3>
                      <p className="text-[14px] leading-relaxed text-slate-600">{a.shortDescription}</p>
                      <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[13px] font-medium text-blue-600">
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

        {/* Web Sites Preview */}
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[12px] font-medium text-blue-600">WEB PLATFORMLARI</p>
                <h2 className="mt-1.5 text-[30px] font-semibold tracking-tight md:text-[36px]">
                  Web Sitelerimiz
                </h2>
                <p className="mt-2 text-slate-600">Aktif yayında olan web uygulamaları ve kurumsal sistemler</p>
              </div>
              <Link
                to="/web-siteleri"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-blue-600 hover:text-blue-700"
              >
                <span>Tüm web siteleri</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {WEB_SITES.map((site) => (
                <a
                  key={site.id}
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sticker-hover group flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                      {site.category}
                    </span>
                    <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-blue-600" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-1 text-[18px] font-semibold text-slate-900 group-hover:text-blue-600">
                    {site.name}
                  </h3>
                  <p className="text-[14px] text-slate-600">{site.description}</p>
                  <span className="mt-auto pt-2 font-mono text-[12px] text-slate-400">{site.domain}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Videos */}
        <section className="border-t border-slate-200/80 bg-slate-50 py-16 md:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[12px] font-medium text-red-600">YOUTUBE &amp; MEDYA</p>
                <h2 className="mt-1.5 text-[30px] font-semibold tracking-tight md:text-[36px]">
                  Son Videolar
                </h2>
                <p className="mt-2 text-slate-600">Oyun geliştirme, yazılım ve dijital içerik paylaşımlarımız</p>
              </div>
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-slate-900 hover:text-blue-600"
              >
                <span>YouTube kanalı</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </a>
            </div>

            {videos === null ? (
              <p className="text-slate-500">Yükleniyor</p>
            ) : videos.length === 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
                <div>
                  <h3 className="text-[20px] font-semibold">YouTube kanalımızda yayındayız</h3>
                  <p className="mt-1 text-slate-600">Yeni oyun geliştirme ve yazılım videoları için kanalı takip edebilirsiniz</p>
                </div>
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-slate-900 px-5 text-[14px] font-medium text-white hover:bg-slate-800"
                >
                  <Play className="h-4 w-4 fill-red-500 text-red-500" strokeWidth={1.75} />
                  <span>Kanala git</span>
                </a>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {videos.slice(0, 6).map((v, i) => {
                  const id = ytId(v.url);
                  const thumb = safeUrl(v.thumbnail_url) || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '');
                  const featured = i === 0 && Boolean(v.is_featured) && id;

                  if (featured) {
                    return (
                      <div key={v.id} className="flex flex-col gap-3 md:col-span-2 lg:row-span-2">
                        <iframe
                          className="aspect-video w-full rounded-2xl border border-slate-200 bg-slate-900"
                          src={`https://www.youtube-nocookie.com/embed/${id}`}
                          title={v.title}
                          loading="lazy"
                          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                        <h3 className="text-[20px] font-semibold leading-snug">{v.title}</h3>
                        {v.description && <p className="text-[14px] text-slate-600">{v.description}</p>}
                      </div>
                    );
                  }

                  return (
                    <a
                      key={v.id}
                      href={safeUrl(v.url) || youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col gap-2.5"
                    >
                      <div className="relative aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-200">
                        {thumb && (
                          <img
                            src={thumb}
                            alt={v.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        )}
                        <span className="absolute bottom-2.5 left-2.5 grid h-8 w-10 place-items-center rounded-lg bg-slate-900/90 text-white">
                          <Play className="h-3.5 w-3.5 fill-red-500 text-red-500" strokeWidth={1.75} />
                        </span>
                      </div>
                      <h3 className="text-[16px] font-semibold leading-snug group-hover:text-blue-600">{v.title}</h3>
                      <span className="font-mono text-[12px] text-slate-500">
                        {[v.platform, v.published_at].filter(Boolean).join(' · ')}
                      </span>
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Blog Preview */}
        {blogs && blogs.length > 0 && (
          <section className="py-16 md:py-24">
            <div className="mx-auto max-w-[1200px] px-6">
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[12px] font-medium text-blue-600">BLOG</p>
                  <h2 className="mt-1.5 text-[30px] font-semibold tracking-tight md:text-[36px]">
                    Geliştirme Notları
                  </h2>
                </div>
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-blue-600 hover:text-blue-700"
                >
                  <span>Tüm yazılar</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                {blogs.slice(0, 3).map((p) => (
                  <Link
                    key={p.id}
                    to={`/blog#${encodeURIComponent(p.slug)}`}
                    className="sticker-hover group flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                  >
                    <span className="font-mono text-[12px] text-slate-500">
                      {p.date} · {p.category}
                    </span>
                    <h3 className="text-[18px] font-semibold leading-snug text-slate-900 group-hover:text-blue-600">
                      {p.title}
                    </h3>
                    <p className="text-[14px] leading-relaxed text-slate-600">{p.summary}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Contact */}
        <section id="iletisim" className="border-t border-slate-200/80 bg-slate-50 py-16 md:py-24">
          <div className="mx-auto grid max-w-[1200px] items-start gap-12 px-6 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="font-mono text-[12px] font-medium text-blue-600">İLETİŞİM</p>
              <h2 className="mt-1.5 text-[30px] font-semibold tracking-tight md:text-[36px]">
                Projeniz veya iş birliği için ulaşın
              </h2>
              <p className="mt-4 max-w-[34rem] text-[16px] leading-relaxed text-slate-600">
                Oyun geliştirme, mobil yazılım, otomasyon sistemleri veya dijital içerik iş birlikleri için doğrudan mesaj gönderebilirsiniz.
              </p>

              <ul className="mt-8 space-y-3 text-[15px]">
                <li className="grid grid-cols-[80px_1fr] gap-3">
                  <span className="text-slate-500">E-posta</span>
                  <a
                    href={`mailto:${contact.email || 'iletisim@keskindev.com'}`}
                    className="font-medium text-slate-900 hover:text-blue-600"
                  >
                    {contact.email || 'iletisim@keskindev.com'}
                  </a>
                </li>
                <li className="grid grid-cols-[80px_1fr] gap-3">
                  <span className="text-slate-500">Konum</span>
                  <span className="text-slate-700">{contact.address || 'Kayseri, Türkiye'}</span>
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
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900"
                    >
                      <Icon className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
                      <span>{label}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-7 shadow-xs"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-[13px] font-medium text-slate-700">
                  <span>Adınız</span>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-[15px] text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </label>
                <label className="grid gap-1.5 text-[13px] font-medium text-slate-700">
                  <span>E-posta</span>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-[15px] text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </label>
              </div>
              <label className="grid gap-1.5 text-[13px] font-medium text-slate-700">
                <span>Konu</span>
                <input
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Oyun, yazılım veya iş birliği"
                  className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-[15px] text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </label>
              <label className="grid gap-1.5 text-[13px] font-medium text-slate-700">
                <span>Mesaj</span>
                <textarea
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="resize-y rounded-lg border border-slate-300 bg-white p-3 text-[15px] text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={sending}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-[15px] font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                <Send className="h-4 w-4" strokeWidth={1.75} />
                <span>{sending ? 'Gönderiliyor' : 'Gönder'}</span>
              </button>
              {notice.text && (
                <p
                  role="status"
                  className={`text-[14px] ${notice.type === 'ok' ? 'text-emerald-600' : 'text-red-600'}`}
                >
                  {notice.text}
                </p>
              )}
            </form>
          </div>
        </section>
      </main>

      <Footer copyright={settings?.footer?.copyright} />
    </div>
  );
}
