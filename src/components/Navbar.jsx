import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Play, X } from 'lucide-react';
import { DEFAULT_YOUTUBE, safeUrl } from '../lib/api';

const NAV_ITEMS = [
  { label: 'Oyunlar', to: '/oyunlar' },
  { label: 'Uygulamalar', to: '/uygulamalar' },
  { label: 'Web Siteleri', href: '/#web-siteleri' },
  { label: 'Blog', to: '/blog' },
  { label: 'İletişim', href: '/#iletisim' }
];

export default function Navbar({ youtubeUrl }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const yt = safeUrl(youtubeUrl) || DEFAULT_YOUTUBE;

  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.08] bg-[#f6f5f2]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-4 sm:px-6">
        <Link to="/" className="inline-flex items-center" aria-label="KeskinDev ana sayfa">
          <img src="/assets/logo.svg" alt="KeskinDev" className="h-9 w-auto" />
        </Link>

        <nav className="mr-auto hidden items-center gap-1 md:flex" aria-label="Ana menü">
          {NAV_ITEMS.map((item) =>
            item.to ? (
              <Link
                key={item.label}
                to={item.to}
                className={`rounded-lg px-3.5 py-2 text-[14px] font-medium transition-colors duration-150 ${
                  pathname === item.to
                    ? 'bg-black/[0.06] text-[#111214]'
                    : 'text-[#52525b] hover:bg-black/[0.04] hover:text-[#111214]'
                }`}
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.href}
                className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-[#52525b] transition-colors duration-150 hover:bg-black/[0.04] hover:text-[#111214]"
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
          className="ml-auto inline-flex h-9 items-center gap-2 rounded-lg bg-[#0e0f12] px-3.5 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#23252c] md:ml-0"
        >
          <Play className="h-3.5 w-3.5 fill-[#e85d2a] text-[#e85d2a]" strokeWidth={1.75} />
          <span className="hidden sm:inline">YouTube</span>
        </a>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'}
          aria-expanded={open}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#111214] hover:bg-black/[0.05] md:hidden"
        >
          {open ? <X className="h-5 w-5" strokeWidth={1.75} /> : <Menu className="h-5 w-5" strokeWidth={1.75} />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-black/[0.08] bg-[#f6f5f2] px-4 pb-4 pt-2 md:hidden" aria-label="Mobil menü">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) =>
              item.to ? (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-[15px] font-medium ${
                    pathname === item.to ? 'bg-black/[0.06] text-[#111214]' : 'text-[#52525b] hover:bg-black/[0.04]'
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-[15px] font-medium text-[#52525b] hover:bg-black/[0.04]"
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
