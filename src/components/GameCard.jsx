import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { safeUrl } from '../lib/api';

const DEFAULT_GAME_COVERS = {
  'ada-medeniyeti': '/assets/cover-ada.jpg'
};

export default function GameCard({ game, featured = false }) {
  const [hovered, setHovered] = useState(false);
  const [frameIdx, setFrameIdx] = useState(0);

  const fallbackCover = DEFAULT_GAME_COVERS[(game.slug || game.id || '').toLowerCase()] || '';

  const frames = useMemo(() => {
    const raw = [game.cover_url || fallbackCover, ...(Array.isArray(game.gallery) ? game.gallery : [])]
      .map(safeUrl)
      .filter(Boolean);
    return Array.from(new Set(raw));
  }, [game.cover_url, game.gallery, fallbackCover]);

  useEffect(() => {
    if (!hovered || frames.length < 2) {
      setFrameIdx(0);
      return;
    }
    const id = setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % frames.length);
    }, 900);
    return () => clearInterval(id);
  }, [hovered, frames.length]);

  const currentCover = frames[frameIdx] || '';
  const play = safeUrl(game.play_url);
  const store = safeUrl(game.store_url);
  const detailHref = `/oyun/${encodeURIComponent(game.slug || game.id)}`;

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`card-lift group flex flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white hover:border-black/20 ${
        featured ? 'md:col-span-2 md:flex-row' : ''
      }`}
    >
      <Link
        to={detailHref}
        className={`relative block overflow-hidden bg-[#0e0f12] ${
          featured ? 'aspect-[16/10] md:aspect-auto md:min-h-[300px] md:flex-[1.35]' : 'aspect-[16/10]'
        }`}
      >
        {currentCover ? (
          <img
            src={currentCover}
            alt={game.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-white">
            <span className="font-editorial text-[64px] leading-none">{(game.title || '?').charAt(0)}</span>
            <span className="mt-2 font-mono text-[11px] text-white/60">{game.studio || 'Seyir Games'}</span>
          </div>
        )}

        {game.status && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1 font-mono text-[11px] font-medium text-[#111214]">
            <span className={`h-1.5 w-1.5 rounded-full ${game.status === 'Yayında' ? 'bg-emerald-600' : 'bg-amber-500'}`} />
            {game.status}
          </span>
        )}

        {frames.length > 1 && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-black/70 px-2 py-1">
            {frames.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all ${idx === frameIdx ? 'w-4 bg-white' : 'w-1.5 bg-white/45'}`}
              />
            ))}
          </div>
        )}
      </Link>

      <div className={`flex flex-1 flex-col gap-2.5 ${featured ? 'p-6 md:p-8' : 'p-6'}`}>
        <div className="font-mono text-[12px] text-[#71717a]">
          {[game.studio || 'Seyir Games', game.genre, game.age_range].filter(Boolean).join(' · ')}
        </div>
        <Link to={detailHref} className="hover:text-[#e85d2a]">
          <h3 className={featured ? 'text-[26px] font-semibold leading-tight tracking-[-0.02em]' : 'text-[20px] font-semibold leading-snug tracking-[-0.015em]'}>
            {game.title}
          </h3>
        </Link>
        <p className="text-[15px] leading-relaxed text-[#52525b]">{game.short_description}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-4">
          {play && (
            <a
              href={play}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#e85d2a] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#cf4d1f]"
            >
              <Play className="h-4 w-4 fill-current" strokeWidth={1.75} />
              <span>Oyna</span>
            </a>
          )}
          <Link
            to={detailHref}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-black/15 bg-white px-4 text-[14px] font-medium text-[#111214] transition-colors hover:border-black/40"
          >
            <span>İncele</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
          {store && (
            <a
              href={store}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center rounded-lg border border-black/15 px-3.5 text-[14px] font-medium text-[#52525b] hover:border-black/40 hover:text-[#111214]"
            >
              Mağaza
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
