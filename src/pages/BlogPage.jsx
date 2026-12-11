import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, Eye, Search, User, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import { publicGet } from '../lib/api';

function renderMarkdownBlocks(content) {
  if (!content) return null;
  const blocks = content.split(/\n\n+/);
  return blocks.map((raw, i) => {
    const block = raw.trim();
    if (!block) return null;
    if (block.startsWith('### ')) {
      return (
        <h3 key={i} className="mt-6 text-[20px] font-semibold text-ink">
          {block.slice(4)}
        </h3>
      );
    }
    if (block.startsWith('## ')) {
      return (
        <h2 key={i} className="mt-8 text-[24px] font-semibold text-ink">
          {block.slice(3)}
        </h2>
      );
    }
    if (block.startsWith('# ')) {
      return (
        <h2 key={i} className="mt-8 text-[26px] font-semibold text-ink">
          {block.slice(2)}
        </h2>
      );
    }
    const lines = block.split('\n');
    if (lines.every((l) => /^(- |\d+\. )/.test(l.trim()))) {
      return (
        <ul key={i} className="my-4 list-disc space-y-2 pl-6 text-ink-2">
          {lines.map((l, j) => (
            <li key={j}>{formatInline(l.trim().replace(/^(- |\d+\. )/, ''))}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={i} className="my-4 leading-[1.7] text-ink-2">
        {formatInline(block)}
      </p>
    );
  });
}

function formatInline(text) {
  const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="rounded bg-paper-alt px-1.5 py-0.5 font-mono text-[13px] text-ink">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

export default function BlogPage() {
  const [blogs, setBlogs] = useState(null);
  const [settings, setSettings] = useState(null);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [activePost, setActivePost] = useState(null);
  const { hash } = useLocation();

  useEffect(() => {
    publicGet('/api/public/settings').then((d) => d && setSettings(d));
    publicGet('/api/public/blogs').then((d) => setBlogs(d || []));
  }, []);

  useEffect(() => {
    if (!hash || !blogs) return;
    const slug = decodeURIComponent(hash.replace(/^#/, ''));
    if (slug) openPost(slug);
  }, [hash, blogs]);

  useEffect(() => {
    if (!activePost) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActivePost(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePost]);

  async function openPost(slug) {
    const data = await publicGet(`/api/public/blogs/${encodeURIComponent(slug)}`);
    if (data) setActivePost(data);
  }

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

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar youtubeUrl={settings?.social?.youtube} />

      <main className="mx-auto max-w-[1200px] px-6 py-12 md:py-16">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-3 font-mono text-[12px] text-ink-muted">Geliştirme notları</p>
            <h1 className="text-[36px] font-semibold leading-[1.1] tracking-[-0.02em] md:text-[48px]">
              Blog
            </h1>
            <p className="mt-3 max-w-[34rem] text-[17px] text-ink-2">
              Oyun geliştirme, mobil mimari ve projelerde öğrendiğim pratik notlar.
            </p>
          </div>

          <label className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" strokeWidth={1.75} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Yazı ara"
              className="h-10 w-full rounded-[10px] border border-ink/15 bg-card pl-9 pr-3 text-[14px] text-ink focus:border-ink focus:outline-none"
            />
          </label>
        </div>

        {/* Categories */}
        <div className="mb-10 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`h-9 cursor-pointer rounded-[10px] border px-3.5 text-[14px] transition-colors duration-150 ${
              category === 'all'
                ? 'border-ink bg-ink text-paper'
                : 'border-ink/10 bg-card text-ink hover:border-ink'
            }`}
          >
            Tümü ({blogs ? blogs.length : 0})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`h-9 cursor-pointer rounded-[10px] border px-3.5 text-[14px] transition-colors duration-150 ${
                category === cat
                  ? 'border-ink bg-ink text-paper'
                  : 'border-ink/10 bg-card text-ink hover:border-ink'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {blogs === null ? (
          <p className="py-12 text-ink-muted">Yazılar yükleniyor</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-ink/15 p-12 text-center text-ink-2">
            Eşleşen yazı bulunamadı.
          </div>
        ) : (
          <>
            {featured && (
              <article
                onClick={() => openPost(featured.slug)}
                className="sticker sticker-hover mb-10 cursor-pointer rounded-2xl border-2 border-ink bg-card p-7 md:p-9"
              >
                <div className="mb-3 flex flex-wrap items-center gap-3 font-mono text-[12px] text-ink-muted">
                  <span className="rounded-[6px] border border-ink/15 bg-sun/40 px-2 py-0.5 text-ink">
                    {featured.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {featured.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {featured.readTime}
                  </span>
                </div>
                <h2 className="text-[26px] font-semibold leading-tight md:text-[32px]">{featured.title}</h2>
                <p className="mt-3 max-w-[46rem] text-[16px] text-ink-2">{featured.summary}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 border-b-2 border-sun pb-0.5 text-[15px] font-medium text-ink">
                  <span>Yazıyı oku</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </span>
              </article>
            )}

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {list.map((b) => (
                <article
                  key={b.id}
                  onClick={() => openPost(b.slug)}
                  className="group flex cursor-pointer flex-col rounded-2xl border border-ink/10 bg-card p-6 transition-colors duration-150 hover:border-ink"
                >
                  <div className="mb-3 flex items-center justify-between gap-2 font-mono text-[12px] text-ink-muted">
                    <span>{b.category}</span>
                    <span>{b.date}</span>
                  </div>
                  <h3 className="text-[19px] font-semibold leading-snug decoration-sun decoration-[3px] underline-offset-4 group-hover:underline">
                    {b.title}
                  </h3>
                  <p className="mt-2 flex-1 text-[15px] text-ink-2">{b.summary}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-3 font-mono text-[12px] text-ink-muted">
                    <span>{b.readTime}</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {b.views || 0}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Reader Modal */}
      {activePost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActivePost(null);
          }}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-[2px] md:p-8"
        >
          <div className="my-auto w-full max-w-3xl rounded-2xl border-2 border-ink bg-card shadow-xl">
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
              <span className="font-mono text-[12px] text-ink-muted">{activePost.category}</span>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                aria-label="Kapat"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-2 hover:bg-paper-alt hover:text-ink"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
            <div className="px-6 py-6 md:px-10 md:py-8">
              <h1 id="reader-title" className="text-[28px] font-semibold leading-tight md:text-[34px]">
                {activePost.title}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-4 border-b border-ink/10 pb-5 font-mono text-[12px] text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {activePost.author}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {activePost.date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {activePost.readTime}
                </span>
              </div>
              <div className="mt-6 text-[16px]">{renderMarkdownBlocks(activePost.content)}</div>
              {(activePost.tags || []).length > 0 && (
                <div className="mt-8 flex flex-wrap gap-2 border-t border-ink/10 pt-5">
                  {activePost.tags.map((t) => (
                    <span key={t} className="rounded-[6px] bg-paper-alt px-2.5 py-1 font-mono text-[12px] text-ink-2">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-paper-alt p-5">
                <p className="text-[15px] text-ink-2">Proje veya oyun fikrin için doğrudan yazabilirsin.</p>
                <Link
                  to="/#iletisim"
                  onClick={() => setActivePost(null)}
                  className="sticker inline-flex h-10 items-center rounded-[10px] border-2 border-ink bg-sun px-4 text-[14px] font-medium text-ink"
                >
                  İletişime geç
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
