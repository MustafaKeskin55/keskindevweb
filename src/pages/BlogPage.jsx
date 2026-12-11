import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Calendar, Check, Clock, Eye, Link2, Search, User, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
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
  const [readProgress, setReadProgress] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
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
    if (data) {
      setReadProgress(0);
      setCopiedLink(false);
      setActivePost(data);
    }
  }

  function copyPostLink() {
    if (!activePost) return;
    const url = `${window.location.origin}/blog#${encodeURIComponent(activePost.slug)}`;
    navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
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
    <div className="min-h-screen overflow-x-hidden bg-[#f6f5f2] text-[#111214]">
      <Navbar youtubeUrl={settings?.social?.youtube} />

      <section className="bg-[#0e0f12] py-14 text-white md:py-20">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-end justify-between gap-6 px-4 sm:px-6">
          <div>
            <p className="mb-3 font-mono text-[12px] text-[#e85d2a]">Geliştirme notları</p>
            <h1 className="text-[34px] font-medium leading-[1.08] tracking-[-0.03em] text-white sm:text-[46px] md:text-[56px]">
              Blog
            </h1>
            <p className="mt-3 max-w-[34rem] text-[16px] text-white/70 sm:text-[17px]">
              Oyun geliştirme, mobil mimari ve projelerde öğrendiğimiz teknik notlar.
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
        {/* Categories */}
        <div className="mb-10 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`h-9 shrink-0 cursor-pointer rounded-lg border px-3.5 text-[14px] font-medium transition-colors duration-150 ${
              category === 'all'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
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
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {blogs === null ? (
          <p className="py-12 text-slate-500">Yazılar yükleniyor</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-600">
            Eşleşen yazı bulunamadı.
          </div>
        ) : (
          <>
            {featured && (
              <article
                onClick={() => openPost(featured.slug)}
                className="sticker-hover group mb-10 cursor-pointer rounded-2xl border border-slate-200 bg-white p-7 shadow-xs hover:border-blue-500/40 md:p-9"
              >
                <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-[12px] text-slate-500">
                  <span className="rounded-md bg-blue-50 px-2.5 py-0.5 font-medium text-blue-700">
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
                <h2 className="text-[26px] font-semibold leading-tight text-slate-900 group-hover:text-blue-600 md:text-[32px]">
                  {featured.title}
                </h2>
                <p className="mt-3 max-w-[46rem] text-[16px] leading-relaxed text-slate-600">{featured.summary}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-blue-600">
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
                  className="sticker-hover group flex cursor-pointer flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-blue-500/40"
                >
                  <div className="mb-4 flex items-center justify-between gap-2 font-mono text-[11px] text-slate-500">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">{b.category}</span>
                    <span>{b.date}</span>
                  </div>
                  <h3 className="text-[19px] font-semibold leading-snug text-slate-900 group-hover:text-blue-600">
                    {b.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-[14px] leading-relaxed text-slate-600">{b.summary}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 font-mono text-[12px] text-slate-500">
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
          onScroll={(e) => {
            const el = e.currentTarget;
            const max = el.scrollHeight - el.clientHeight;
            setReadProgress(max > 0 ? Math.min(100, Math.round((el.scrollTop / max) * 100)) : 0);
          }}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-[2px] md:p-8"
        >
          <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="h-1 w-full bg-black/5">
              <div className="h-full bg-[#e85d2a] transition-[width] duration-150" style={{ width: `${readProgress}%` }} />
            </div>
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <span className="rounded-md bg-blue-50 px-2.5 py-0.5 font-mono text-[12px] font-medium text-blue-700">
                {activePost.category}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copyPostLink}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-[12px] font-medium text-slate-600 hover:border-slate-400 hover:text-slate-900"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2} /> : <Link2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
                  <span>{copiedLink ? 'Kopyalandı' : 'Paylaş'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  aria-label="Kapat"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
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
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 p-5">
                <p className="text-[15px] text-slate-600">Proje veya oyun fikriniz için doğrudan yazabilirsiniz.</p>
                <Link
                  to="/#iletisim"
                  onClick={() => setActivePost(null)}
                  className="inline-flex h-10 items-center rounded-xl bg-[#e85d2a] px-4 text-[14px] font-medium text-white hover:bg-[#cf4d1f]"
                >
                  İletişime geç
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer copyright={settings?.footer?.copyright} address={settings?.contact?.address} />
    </div>
  );
}
