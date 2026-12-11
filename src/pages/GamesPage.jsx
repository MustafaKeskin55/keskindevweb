import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gamepad2, Play, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { publicGet, safeUrl } from '../lib/api';

const COVER_BG = ['#dbeafe', '#e0f2fe', '#dcfce7', '#fef3c7', '#ede9fe'];

export default function GamesPage() {
  const [settings, setSettings] = useState(null);
  const [games, setGames] = useState(null);
  const [filter, setFilter] = useState('Tümü');

  useEffect(() => {
    window.scrollTo(0, 0);
    publicGet('/api/public/settings').then((d) => d && setSettings(d));
    publicGet('/api/public/games').then((d) => setGames(d || []));
  }, []);

  const filters = useMemo(() => {
    if (!games) return ['Tümü'];
    return ['Tümü', ...new Set(games.map((g) => g.genre).filter(Boolean))];
  }, [games]);

  const list = useMemo(() => {
    if (!games) return [];
    return filter === 'Tümü' ? games : games.filter((g) => g.genre === filter);
  }, [games, filter]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-slate-900">
      <Navbar youtubeUrl={settings?.social?.youtube} />

      <section className="border-b border-white/10 bg-gradient-to-b from-[#0b1120] via-[#0f172a] to-[#131f3a] py-14 text-white md:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[12px] text-slate-300">
            <Gamepad2 className="h-3.5 w-3.5 text-blue-400" strokeWidth={1.75} />
            <span>Seyir Games</span>
          </div>
          <h1 className="mt-4 text-[34px] font-semibold leading-[1.1] tracking-[-0.025em] text-white sm:text-[44px] md:text-[52px]">
            Web ve Mobil Oyunlar
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-slate-300 sm:text-[17px]">
            Seyir Games çatısında geliştirdiğimiz tarayıcıda anında oynanan web oyunları ve çocuklar için eğitici mobil oyun dünyası.
          </p>

          {filters.length > 1 && (
            <div className="mt-8 flex gap-2 overflow-x-auto pb-1">
              {filters.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`h-9 shrink-0 cursor-pointer rounded-lg border px-4 text-[14px] font-medium transition-colors ${
                    filter === f
                      ? 'border-blue-500 bg-blue-600 text-white'
                      : 'border-white/15 bg-white/[0.05] text-slate-300 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-6 py-14 md:py-20">
        {games === null ? (
          <p className="text-slate-500">Oyunlar yükleniyor</p>
        ) : list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-600">
            Bu kategoride henüz oyun bulunmuyor.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {list.map((g, i) => {
              const cover = safeUrl(g.cover_url);
              const play = safeUrl(g.play_url);
              const store = safeUrl(g.store_url);
              const detailHref = `/oyun/${encodeURIComponent(g.slug || g.id)}`;
              const featured = Boolean(g.is_featured) && filter === 'Tümü' && i === 0;

              return (
                <article
                  key={g.id}
                  className={`sticker-hover flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs ${
                    featured ? 'md:col-span-2 md:flex-row' : ''
                  }`}
                >
                  <Link
                    to={detailHref}
                    className={`relative block overflow-hidden ${
                      featured
                        ? 'aspect-[16/10] md:aspect-auto md:min-h-[280px] md:flex-[1.25]'
                        : 'aspect-[16/10]'
                    }`}
                    style={{ backgroundColor: cover ? '#0f172a' : (g.cover_color || COVER_BG[i % COVER_BG.length]) }}
                  >
                    {cover ? (
                      <img src={cover} alt={g.title} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <span className="grid h-full w-full place-items-center text-[84px] font-semibold tracking-tight text-slate-900/75">
                        {(g.title || '?').charAt(0)}
                      </span>
                    )}
                    {g.status && (
                      <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-800 shadow-xs">
                        {g.status}
                      </span>
                    )}
                  </Link>

                  <div className={`flex flex-1 flex-col gap-2.5 ${featured ? 'p-6 md:p-8' : 'p-6'}`}>
                    <div className="font-mono text-[12px] text-slate-500">
                      {[g.studio || 'Seyir Games', g.genre, g.age_range].filter(Boolean).join(' · ')}
                    </div>
                    <Link to={detailHref} className="hover:text-blue-600">
                      <h2 className={featured ? 'text-[26px] font-semibold leading-tight' : 'text-[20px] font-semibold leading-snug'}>
                        {g.title}
                      </h2>
                    </Link>
                    <p className="text-[15px] leading-relaxed text-slate-600">{g.short_description}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-4">
                      {play && (
                        <a
                          href={play}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-[14px] font-medium text-white transition-colors hover:bg-blue-700"
                        >
                          <Play className="h-4 w-4 fill-current" strokeWidth={1.75} />
                          <span>Oyna</span>
                        </a>
                      )}
                      <Link
                        to={detailHref}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-[14px] font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900"
                      >
                        <span>İncele</span>
                        <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                      </Link>
                      {store && (
                        <a
                          href={store}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-10 items-center rounded-lg border border-slate-200 px-3.5 text-[14px] font-medium text-slate-600 hover:border-slate-400 hover:text-slate-900"
                        >
                          Mağaza
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Seyir Games Studio Banner */}
        <section className="mt-20 rounded-2xl bg-slate-900 p-8 text-white md:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1.3fr_0.7fr]">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[12px] text-blue-400">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>OYUN STÜDYOMUZ</span>
              </div>
              <h2 className="mt-3 text-[28px] font-semibold tracking-tight md:text-[34px]">
                {settings?.home?.studioName || 'Seyir Games'}
              </h2>
              <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-slate-300">
                {settings?.home?.studioText ||
                  'Seyir Games, KeskinDev bünyesinde çocuklar ve tüm oyuncular için hızlı, renkli ve her cihazdan erişilebilen web ve mobil oyunlar geliştiren oyun stüdyosudur.'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="text-[13px] font-medium text-white">Web Oyunları</div>
                <div className="mt-1 text-[13px] text-slate-400">Kurulumsuz tarayıcı deneyimi</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="text-[13px] font-medium text-white">Masalya</div>
                <div className="mt-1 text-[13px] text-slate-400">2B ve 3B çocuk oyunları</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer copyright={settings?.footer?.copyright} address={settings?.contact?.address} />
    </div>
  );
}
