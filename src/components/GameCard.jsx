import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { safeUrl } from '../lib/api';

export default function GameCard({ game, featured = false }) {
  const [hovered, setHovered] = useState(false);
  const [frameIdx, setFrameIdx] = useState(0);

  const frames = useMemo(() => {
    const raw = [game.cover_url, ...(Array.isArray(game.gallery) ? game.gallery : [])]
      .map(safeUrl)
      .filter(Boolean);
    return Array.from(new Set(raw));
  }, [game.cover_url, game.gallery]);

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
      className={`group flex flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-black/20 hover:shadow-[0_14px_32px_rgba(14,15,18,0.09)] ${
        featured ? 'md:col-span-2 md:flex-row' : ''
      }`}
    >
      <Link
        to={detailHref}
        className={`relative block overflow-hidden bg-[#0e0f12] ${
          featured ? 'aspect-[16/9] md:aspect-auto md:min-h-[240px] md:flex-[1.2]' : 'aspect-[16/9]'
        }`}
      >
        {currentCover ? (
          <img
            src={currentCover}
            alt={game.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
          />
        ) : play ? (
          <iframe
            src={play}
            title={`${game.title} canlı önizleme`}
            loading="lazy"
            sandbox="allow-scripts allow-same-origin"
            className="pointer-events-none absolute left-0 top-0 h-[720px] w-[1280px] origin-top-left scale-[0.30] border-0 bg-[#0e0f12] sm:scale-[0.29]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-5 text-center text-white">
            <span className="font-editorial text-[52px] leading-none">{(game.title || '?').charAt(0)}</span>
            <span className="mt-1.5 font-mono text-[11px] text-white/55">{game.studio || 'Seyir Games'}</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {game.status && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-white/95 px-2 py-0.5 font-mono text-[11px] font-medium text-[#111214] shadow-2xs">
            <span className={`h-1.5 w-1.5 rounded-full ${game.status === 'Yayında' ? 'bg-emerald-600' : 'bg-amber-500'}`} />
            {game.status}
          </span>
        )}

        {play && (
          <span className="pointer-events-none absolute bottom-3 right-3 inline-flex translate-y-1 items-center gap-1 rounded-lg bg-[#e85d2a] px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <Play className="h-3 w-3 fill-current" strokeWidth={1.75} />
            <span>Oyna</span>
          </span>
        )}

        {frames.length > 1 && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-black/70 px-2 py-1">
            {frames.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all ${idx === frameIdx ? 'w-3.5 bg-white' : 'w-1.5 bg-white/45'}`}
              />
            ))}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="font-mono text-[11px] text-[#71717a]">
          {[game.studio || 'Seyir Games', game.genre, game.age_range].filter(Boolean).join(' · ')}
        </div>
        <Link to={detailHref} className="hover:text-[#e85d2a]">
          <h3 className="text-[19px] font-semibold leading-snug tracking-[-0.015em] text-[#111214] transition-colors group-hover:text-[#e85d2a]">
            {game.title}
          </h3>
        </Link>
        <p className="line-clamp-2 text-[14px] leading-relaxed text-[#52525b]">{game.short_description}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
          {play && (
            <a
              href={play}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#e85d2a] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#cf4d1f]"
            >
              <Play className="h-3.5 w-3.5 fill-current" strokeWidth={1.75} />
              <span>Oyna</span>
            </a>
          )}
          <Link
            to={detailHref}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/15 bg-white px-3.5 text-[13px] font-medium text-[#111214] transition-colors hover:border-black/40"
          >
            <span>İncele</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={1.75} />
          </Link>
          {store && (
            <a
              href={store}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center rounded-lg border border-black/15 px-3 text-[13px] font-medium text-[#52525b] hover:border-black/40 hover:text-[#111214]"
            >
              Mağaza
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
