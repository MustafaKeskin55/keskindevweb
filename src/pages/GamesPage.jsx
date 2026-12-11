import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gamepad2, Play, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import GameCard from '../components/GameCard';
import { publicGet } from '../lib/api';
import { mergeSections } from '../lib/sections';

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

  const sec = useMemo(() => mergeSections(settings?.sections), [settings]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f6f5f2] text-[#111214]">
      <Navbar youtubeUrl={settings?.social?.youtube} />

      <section className="bg-[#0e0f12] py-14 text-white md:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <p className="inline-flex items-center gap-2 font-mono text-[12px] text-white/65">
            <Gamepad2 className="h-3.5 w-3.5 text-[#e85d2a]" strokeWidth={1.75} />
            <span>Seyir Games</span>
          </p>
          <h1 className="mt-4 text-[34px] font-medium leading-[1.08] tracking-[-0.03em] text-white sm:text-[46px] md:text-[56px]">
            {sec.games.pageTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-white/70 sm:text-[17px]">
            {sec.games.pageDesc}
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
                      ? 'border-[#e85d2a] bg-[#e85d2a] text-white'
                      : 'border-white/15 bg-white/[0.05] text-white/75 hover:border-white/30 hover:text-white'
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
            {list.map((g, i) => (
              <GameCard
                key={g.id}
                game={g}
                index={i}
                featured={Boolean(g.is_featured) && filter === 'Tümü' && i === 0}
              />
            ))}
          </div>
        )}

        {/* Seyir Games Studio Banner */}
        <section className="mt-20 rounded-2xl bg-[#0e0f12] p-8 text-white md:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[12px] text-[#e85d2a]">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Oyun stüdyomuz</span>
              </div>
              <h2 className="mt-3 text-[28px] font-medium tracking-tight md:text-[36px]">
                {settings?.home?.studioName || 'Seyir Games'}
              </h2>
              <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-white/70">
                {settings?.home?.studioText ||
                  'Seyir Games, KeskinDev bünyesinde çocuklar ve tüm oyuncular için hızlı, renkli ve her cihazdan erişilebilen web ve mobil oyunlar geliştiren oyun stüdyosudur.'}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Link
                to="/oyun/ada-medeniyeti"
                className="group rounded-xl border border-white/10 bg-white/[0.05] p-5 transition-colors hover:border-[#e85d2a]/60 hover:bg-white/[0.09]"
              >
                <div className="flex items-center justify-between font-mono text-[11px] text-emerald-300">
                  <span>Web oyunu</span>
                  <span>Yayında</span>
                </div>
                <div className="mt-2 text-[17px] font-medium text-white group-hover:text-[#e85d2a]">Ada Medeniyeti</div>
                <div className="mt-1 text-[13px] text-white/60">Tarayıcıda kurulumsuz strateji ve şehir kurma</div>
              </Link>
              <Link
                to="/oyun/masalya"
                className="group rounded-xl border border-white/10 bg-white/[0.05] p-5 transition-colors hover:border-[#e85d2a]/60 hover:bg-white/[0.09]"
              >
                <div className="flex items-center justify-between font-mono text-[11px] text-amber-300">
                  <span>Mobil oyun</span>
                  <span>3–10 Yaş</span>
                </div>
                <div className="mt-2 text-[17px] font-medium text-white group-hover:text-[#e85d2a]">Masalya</div>
                <div className="mt-1 text-[13px] text-white/60">Çocuklar için sesli 2B ve 3B eğitici oyun dünyası</div>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer copyright={settings?.footer?.copyright} address={settings?.contact?.address} />
    </div>
  );
}
