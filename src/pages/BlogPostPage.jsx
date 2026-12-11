import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, Clock, Eye, Link2, User } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { publicGet } from '../lib/api';

function formatInline(text) {
  const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#111214]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="rounded bg-[#eeece7] px-1.5 py-0.5 font-mono text-[13px] text-[#111214]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function renderMarkdownBlocks(content) {
  if (!content) return null;
  return content.split(/\n\n+/).map((raw, i) => {
    const block = raw.trim();
    if (!block) return null;
    if (block.startsWith('### ')) {
      return (
        <h3 key={i} className="mt-8 text-[21px] font-semibold tracking-tight text-[#111214]">
          {block.slice(4)}
        </h3>
      );
    }
    if (block.startsWith('## ')) {
      return (
        <h2 key={i} className="mt-10 text-[26px] font-semibold tracking-tight text-[#111214]">
          {block.slice(3)}
        </h2>
      );
    }
    if (block.startsWith('# ')) {
      return (
        <h2 key={i} className="mt-10 text-[28px] font-semibold tracking-tight text-[#111214]">
          {block.slice(2)}
        </h2>
      );
    }
    const lines = block.split('\n');
    if (lines.every((l) => /^(- |\d+\. )/.test(l.trim()))) {
      return (
        <ul key={i} className="my-5 list-disc space-y-2.5 pl-6 text-[17px] leading-[1.7] text-[#3f3f46]">
          {lines.map((l, j) => (
            <li key={j}>{formatInline(l.trim().replace(/^(- |\d+\. )/, ''))}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={i} className="my-5 text-[17px] leading-[1.8] text-[#3f3f46]">
        {formatInline(block)}
      </p>
    );
  });
}

export default function BlogPostPage() {
  const { slug } = useParams();
  const [settings, setSettings] = useState(null);
  const [post, setPost] = useState(undefined);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    publicGet('/api/public/settings').then((d) => d && setSettings(d));
    publicGet(`/api/public/blogs/${encodeURIComponent(slug)}`).then((d) => setPost(d || null));
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const copyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f6f5f2] text-[#111214]">
      <div className="fixed left-0 top-0 z-[60] h-[3px] w-full bg-transparent">
        <div className="h-full bg-[#e85d2a] transition-[width] duration-150" style={{ width: `${progress}%` }} />
      </div>

      <Navbar youtubeUrl={settings?.social?.youtube} />

      {post === undefined ? (
        <main className="mx-auto max-w-3xl px-4 py-20 text-[#71717a] sm:px-6">Yazı yükleniyor</main>
      ) : !post ? (
        <main className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
          <h1 className="text-[32px] font-medium">Yazı bulunamadı</h1>
          <p className="mt-2 text-[#52525b]">Aradığınız makale silinmiş veya taşınmış olabilir.</p>
          <Link to="/blog" className="mt-6 inline-flex items-center gap-2 text-[14px] font-medium text-[#e85d2a]">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            <span>Tüm yazılara dön</span>
          </Link>
        </main>
      ) : (
        <>
          <header className="bg-[#0e0f12] py-14 text-white md:py-20">
            <div className="mx-auto max-w-3xl px-4 sm:px-6">
              <div className="mb-8 flex items-center justify-between gap-4">
                <Link to="/blog" className="inline-flex items-center gap-2 text-[14px] text-white/70 hover:text-white">
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                  <span>Tüm yazılar</span>
                </Link>
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 text-[12px] font-medium text-white/85 hover:border-white/30"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2} /> : <Link2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
                  <span>{copied ? 'Link kopyalandı' : 'Paylaş'}</span>
                </button>
              </div>

              <span className="inline-block rounded-md bg-white/10 px-2.5 py-1 font-mono text-[12px] text-[#e85d2a]">
                {post.category}
              </span>
              <h1 className="mt-4 text-[30px] font-medium leading-[1.15] tracking-[-0.025em] text-white sm:text-[42px]">
                {post.title}
              </h1>
              {post.summary && (
                <p className="mt-4 text-[17px] leading-relaxed text-white/70">{post.summary}</p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-white/10 pt-5 font-mono text-[12px] text-white/55">
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {post.author}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {post.date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {post.readTime}
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {post.views || 0} okuma
                </span>
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
            <article className="rounded-2xl border border-black/[0.08] bg-white p-6 sm:p-10">
              {renderMarkdownBlocks(post.content)}

              {(post.tags || []).length > 0 && (
                <div className="mt-10 flex flex-wrap gap-2 border-t border-black/[0.08] pt-6">
                  {post.tags.map((t) => (
                    <span key={t} className="rounded-md bg-[#f6f5f2] px-2.5 py-1 font-mono text-[12px] text-[#52525b]">
                      #{t}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#f6f5f2] p-6">
                <div>
                  <div className="text-[16px] font-medium text-[#111214]">Benzer bir proje mi planlıyorsunuz?</div>
                  <p className="mt-1 text-[14px] text-[#52525b]">Mobil, web, otomasyon veya oyun projeleriniz için doğrudan yazabilirsiniz.</p>
                </div>
                <Link
                  to="/#iletisim"
                  className="inline-flex h-10 items-center rounded-xl bg-[#e85d2a] px-4 text-[14px] font-medium text-white hover:bg-[#cf4d1f]"
                >
                  İletişime geç
                </Link>
              </div>
            </article>
          </main>
        </>
      )}

      <Footer copyright={settings?.footer?.copyright} address={settings?.contact?.address} />
    </div>
  );
}
