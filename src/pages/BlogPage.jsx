import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, Eye, Search } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { publicGet } from '../lib/api';
import { mergeSections } from '../lib/sections';

export default function BlogPage() {
  const [blogs, setBlogs] = useState(null);
  const [settings, setSettings] = useState(null);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    publicGet('/api/public/settings').then((d) => d && setSettings(d));
    publicGet('/api/public/blogs').then((d) => setBlogs(d || []));
  }, []);

  const categories = useMemo(() => {
    if (!blogs) return [];
    return Array.from(new Set(blogs.map((b) => b.category).filter(Boolean)));
  }, [blogs]);

  const filtered = useMemo(() => {
    if (!blogs) return [];
    const q = query.trim().toLowerCase();
    return blogs.filter((b) => {
      const catOk = category === 'all' || b.category === category;
      const qOk =
        !q ||
        (b.title || '').toLowerCase().includes(q) ||
        (b.summary || '').toLowerCase().includes(q) ||
        (b.tags || []).some((t) => t.toLowerCase().includes(q));
      return catOk && qOk;
    });
  }, [blogs, category, query]);

  const featured = category === 'all' && !query && filtered.length > 0 ? filtered[0] : null;
  const list = featured ? filtered.slice(1) : filtered;

  const sec = useMemo(() => mergeSections(settings?.sections), [settings]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f6f5f2] text-[#111214]">
      <Navbar youtubeUrl={settings?.social?.youtube} />

      <section className="bg-[#0e0f12] py-14 text-white md:py-20">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-end justify-between gap-6 px-4 sm:px-6">
          <div>
            <p className="mb-3 font-mono text-[12px] text-[#e85d2a]">Geliştirme notları</p>
            <h1 className="text-[34px] font-medium leading-[1.08] tracking-[-0.03em] text-white sm:text-[46px] md:text-[56px]">
              {sec.blogs.pageTitle}
            </h1>
            <p className="mt-3 max-w-[34rem] text-[16px] text-white/70 sm:text-[17px]">
              {sec.blogs.pageDesc}
            </p>
          </div>

          <label className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" strokeWidth={1.75} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Yazı ara"
              className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.06] pl-9 pr-3 text-[14px] text-white placeholder:text-white/45 focus:border-[#e85d2a] focus:outline-none"
            />
          </label>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 md:py-16">
        <div className="mb-10 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`h-9 shrink-0 cursor-pointer rounded-lg border px-3.5 text-[14px] font-medium transition-colors duration-150 ${
              category === 'all'
                ? 'border-[#0e0f12] bg-[#0e0f12] text-white'
                : 'border-black/10 bg-white text-[#52525b] hover:border-black/30'
            }`}
          >
            Tümü ({blogs ? blogs.length : 0})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`h-9 shrink-0 cursor-pointer rounded-lg border px-3.5 text-[14px] font-medium transition-colors duration-150 ${
                category === cat
                  ? 'border-[#0e0f12] bg-[#0e0f12] text-white'
                  : 'border-black/10 bg-white text-[#52525b] hover:border-black/30'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {blogs === null ? (
          <p className="py-12 text-[#71717a]">Yazılar yükleniyor</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/15 p-12 text-center text-[#52525b]">
            Eşleşen yazı bulunamadı.
          </div>
        ) : (
          <>
            {featured && (
              <Link
                to={`/blog/${encodeURIComponent(featured.slug)}`}
                className="card-lift group mb-10 block rounded-2xl border border-black/[0.08] bg-white p-7 hover:border-black/20 md:p-9"
              >
                <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-[12px] text-[#71717a]">
                  <span className="rounded-md bg-[#f6f5f2] px-2.5 py-0.5 font-medium text-[#111214]">
                    {featured.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {featured.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {featured.readTime}
                  </span>
                </div>
                <h2 className="text-[26px] font-medium leading-tight text-[#111214] group-hover:text-[#e85d2a] md:text-[32px]">
                  {featured.title}
                </h2>
                <p className="mt-3 max-w-[46rem] text-[16px] leading-relaxed text-[#52525b]">{featured.summary}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#e85d2a]">
                  <span>Yazıyı oku</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </span>
              </Link>
            )}

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {list.map((b) => (
                <Link
                  key={b.id}
                  to={`/blog/${encodeURIComponent(b.slug)}`}
                  className="card-lift group flex flex-col rounded-2xl border border-black/[0.08] bg-white p-6 hover:border-black/20"
                >
                  <div className="mb-4 flex items-center justify-between gap-2 font-mono text-[11px] text-[#71717a]">
                    <span className="rounded-md bg-[#f6f5f2] px-2 py-0.5 font-medium text-[#52525b]">{b.category}</span>
                    <span>{b.date}</span>
                  </div>
                  <h3 className="text-[19px] font-medium leading-snug text-[#111214] group-hover:text-[#e85d2a]">
                    {b.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-[14px] leading-relaxed text-[#52525b]">{b.summary}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-black/[0.06] pt-3.5 font-mono text-[12px] text-[#71717a]">
                    <span>{b.readTime}</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {b.views || 0}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>

      <Footer copyright={settings?.footer?.copyright} address={settings?.contact?.address} />
    </div>
  );
}
