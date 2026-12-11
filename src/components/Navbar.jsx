import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Play, X } from 'lucide-react';
import { DEFAULT_YOUTUBE, safeUrl } from '../lib/api';

const NAV_ITEMS = [
  { label: 'Oyunlar', href: '/#oyunlar' },
  { label: 'Seyir Games', href: '/#seyir' },
  { label: 'Videolar', href: '/#videolar' },
  { label: 'Uygulamalar', href: '/#uygulamalar' },
  { label: 'Blog', to: '/blog' },
  { label: 'İletişim', href: '/#iletisim' }
];

export default function Navbar({ youtubeUrl }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const yt = safeUrl(youtubeUrl) || DEFAULT_YOUTUBE;

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/92 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-6">
        <Link to="/" className="inline-flex items-center gap-2.5 text-[18px] font-semibold tracking-tight text-ink">
          <span className="h-5 w-5 rounded-[6px] border-2 border-ink bg-sun" aria-hidden="true" />
          <span>keskindev</span>
        </Link>

        <nav className="mr-auto hidden items-center gap-1 md:flex" aria-label="Ana menü">
          {NAV_ITEMS.map((item) =>
            item.to ? (
              <Link
                key={item.label}
                to={item.to}
                className={`rounded-lg px-3 py-2 text-[15px] transition-colors duration-150 ${
                  pathname === item.to ? 'bg-paper-alt font-medium text-ink' : 'text-ink-2 hover:bg-paper-alt hover:text-ink'
                }`}
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.href}
                className="rounded-lg px-3 py-2 text-[15px] text-ink-2 transition-colors duration-150 hover:bg-paper-alt hover:text-ink"
              >
                {item.label}
              </a>
            )
          )}
        </nav>

        <a
          href={yt}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex h-9 items-center gap-2 rounded-lg border-2 border-ink bg-ink px-3.5 text-[14px] font-medium text-paper transition-colors duration-150 hover:bg-[#342e27] md:ml-0"
        >
          <Play className="h-3.5 w-3.5 fill-yt text-yt" strokeWidth={1.75} />
          <span className="hidden sm:inline">Abone ol</span>
        </a>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'}
          aria-expanded={open}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink transition-colors duration-150 hover:bg-paper-alt md:hidden"
        >
          {open ? <X className="h-5 w-5" strokeWidth={1.75} /> : <Menu className="h-5 w-5" strokeWidth={1.75} />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-ink/10 bg-paper px-4 pb-4 pt-2 md:hidden" aria-label="Mobil menü">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) =>
              item.to ? (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-[15px] text-ink-2 hover:bg-paper-alt hover:text-ink"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-[15px] text-ink-2 hover:bg-paper-alt hover:text-ink"
                >
                  {item.label}
                </a>
              )
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
