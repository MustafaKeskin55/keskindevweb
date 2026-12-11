import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Download,
  FileText,
  Gamepad2,
  Globe,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  Settings,
  Smartphone,
  Video,
  X
} from 'lucide-react';
import { adminFetch, getAdminToken, setAdminToken } from '../lib/api';
import { GhostBtn, PrimaryBtn, inputCls } from '../components/admin/AdminShared';
import { GamesTab, VideosTab } from '../components/admin/GamesVideosTabs';
import { AppsTab, BlogsTab } from '../components/admin/AppsBlogsTabs';
import { WebsitesTab } from '../components/admin/WebsitesTab';
import { SectionsTab } from '../components/admin/SectionsTab';
import { AdKeysTab, MessagesTab, SettingsTab } from '../components/admin/MessagesVaultSettingsTabs';

const NAV_GROUPS = [
  {
    label: 'Genel',
    items: [
      { id: 'overview', label: 'Genel bakış', Icon: LayoutDashboard },
      { id: 'sections', label: 'Sayfalar & bölümler', Icon: Layers }
    ]
  },
  {
    label: 'İçerik',
    items: [
      { id: 'games', label: 'Oyunlar', Icon: Gamepad2 },
      { id: 'videos', label: 'Videolar', Icon: Video },
      { id: 'apps', label: 'Uygulamalar', Icon: Smartphone },
      { id: 'websites', label: 'Web Siteleri', Icon: Globe },
      { id: 'blogs', label: 'Blog yazıları', Icon: FileText }
    ]
  },
  {
    label: 'Yönetim',
    items: [
      { id: 'messages', label: 'Mesajlar', Icon: Mail },
      { id: 'adkeys', label: 'Reklam kasası', Icon: KeyRound },
      { id: 'settings', label: 'Ayarlar', Icon: Settings }
    ]
  }
];

export default function AdminPage() {
  const [authState, setAuthState] = useState('checking'); // checking | guest | ok
  const [passcode, setPasscode] = useState('');
  const [loginErr, setLoginErr] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState('overview');
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState(null);

  const [stats, setStats] = useState({});
  const [games, setGames] = useState([]);
  const [videos, setVideos] = useState([]);
  const [apps, setApps] = useState([]);
  const [websites, setWebsites] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [messages, setMessages] = useState([]);
  const [adKeys, setAdKeys] = useState([]);
  const [settings, setSettings] = useState(null);

  const showToast = useCallback((text, type = 'ok') => {
    setToast({ text, type });
    setTimeout(() => setToast((cur) => (cur?.text === text ? null : cur)), 3200);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [st, g, v, a, w, b, m, k, s] = await Promise.all([
        adminFetch('/api/admin/stats'),
        adminFetch('/api/admin/games'),
        adminFetch('/api/admin/videos'),
        adminFetch('/api/admin/apps'),
        adminFetch('/api/admin/websites'),
        adminFetch('/api/admin/blogs'),
        adminFetch('/api/admin/messages'),
        adminFetch('/api/admin/ad-keys'),
        adminFetch('/api/admin/settings')
      ]);
      setStats(st.data || {});
      setGames(g.data || []);
      setVideos(v.data || []);
      setApps(a.data || []);
      setWebsites(w.data || []);
      setBlogs(b.data || []);
      setMessages(m.data || []);
      setAdKeys(k.data || []);
      setSettings(s.data || null);
    } catch (err) {
      if (err.message === 'UNAUTHORIZED') {
        setAuthState('guest');
      } else {
        showToast(err.message, 'err');
      }
    }
  }, [showToast]);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setAuthState('guest');
      return;
    }
    adminFetch('/api/admin/auth/verify')
      .then(() => {
        setAuthState('ok');
        loadAll();
      })
      .catch(() => setAuthState('guest'));
  }, [loadAll]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginErr('');
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.token) throw new Error(json.error || 'Giriş başarısız');
      setAdminToken(json.token);
      setPasscode('');
      setAuthState('ok');
      loadAll();
    } catch (err) {
      setLoginErr(err.message);
    } finally {
      setLoggingIn(false);
    }
  }

  function handleLogout() {
    setAdminToken('');
    setAuthState('guest');
  }

  async function downloadBackup() {
    try {
      const data = await adminFetch('/api/admin/backup');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `keskindev-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Yedek indirildi');
    } catch (err) {
      showToast(err.message, 'err');
    }
  }

  if (authState === 'checking') {
    return (
      <div className="grid min-h-screen place-items-center bg-dash-bg text-[14px] text-dash-muted">
        Oturum kontrol ediliyor
      </div>
    );
  }

  if (authState === 'guest') {
    return (
      <div className="grid min-h-screen place-items-center bg-dash-bg px-4 text-dash-text">
        <div className="w-full max-w-sm rounded-2xl border border-white/[0.08] bg-dash-card p-7">
          <div className="mb-6 flex items-center gap-2.5">
            <span className="h-5 w-5 rounded-[5px] bg-sun" />
            <span className="text-[16px] font-medium">keskindev yönetim</span>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <label className="grid gap-1.5 text-[13px] text-dash-text-2">
              <span>Yönetici PIN</span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dash-muted" strokeWidth={1.75} />
                <input
                  type="password"
                  required
                  autoFocus
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Şifre"
                  className={`${inputCls} pl-9`}
                />
              </div>
            </label>
            {loginErr && <p className="text-[13px] text-[#e5484d]">{loginErr}</p>}
            <PrimaryBtn type="submit" disabled={loggingIn} className="w-full">
              {loggingIn ? 'Kontrol ediliyor' : 'Giriş yap'}
            </PrimaryBtn>
          </form>
          <div className="mt-6 border-t border-white/[0.08] pt-4">
            <Link to="/" className="text-[13px] text-dash-muted hover:text-dash-text">
              Siteye dön
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Oyunlar', value: stats.totalGames ?? games.length, tab: 'games' },
    { label: 'Videolar', value: stats.totalVideos ?? videos.length, tab: 'videos' },
    { label: 'Uygulamalar', value: stats.totalApps ?? apps.length, tab: 'apps' },
    { label: 'Web siteleri', value: stats.totalWebsites ?? websites.length, tab: 'websites' },
    { label: 'Blog yazıları', value: stats.totalBlogs ?? blogs.length, tab: 'blogs' },
    { label: 'Aktif reklam birimi', value: stats.activeAdKeys ?? 0, tab: 'adkeys' },
    { label: 'Okunmamış mesaj', value: stats.unreadMessages ?? 0, tab: 'messages' }
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col bg-dash-deep p-4 text-dash-text">
      <div className="mb-4 flex items-center justify-between px-2 py-1">
        <div className="flex items-center gap-2.5">
          <span className="h-4 w-4 rounded-[4px] bg-sun" />
          <span className="text-[15px] font-medium">keskindev</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNav(false)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-dash-muted hover:bg-dash-raised md:hidden"
          aria-label="Kapat"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="mb-2 px-2 text-[12px] text-dash-muted">{group.label}</div>
            <div className="space-y-1">
              {group.items.map(({ id, label, Icon }) => {
                const active = tab === id;
                const badge = id === 'messages' && stats.unreadMessages > 0 ? stats.unreadMessages : null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setTab(id);
                      setMobileNav(false);
                    }}
                    className={`flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[14px] transition-colors duration-150 ${
                      active
                        ? 'bg-dash-raised font-medium text-dash-text shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                        : 'text-dash-text-2 hover:bg-dash-raised/50 hover:text-dash-text'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-sun' : 'text-dash-muted'}`} strokeWidth={1.75} />
                    <span className="flex-1 text-left">{label}</span>
                    {badge !== null && (
                      <span className="font-mono text-[11px] tabular-nums text-sun">{badge}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-4 space-y-1 border-t border-white/[0.08] pt-3">
        <Link
          to="/"
          target="_blank"
          className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] text-dash-text-2 hover:bg-dash-raised/50 hover:text-dash-text"
        >
          <ArrowUpRight className="h-4 w-4 text-dash-muted" strokeWidth={1.75} />
          <span>Siteyi aç</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[13px] text-dash-text-2 hover:bg-dash-raised/50 hover:text-[#e5484d]"
        >
          <LogOut className="h-4 w-4 text-dash-muted" strokeWidth={1.75} />
          <span>Çıkış yap</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-dash-bg text-dash-text">
      {/* Desktop sidebar */}
      <aside className="hidden w-[256px] shrink-0 border-r border-white/[0.08] md:block">{SidebarContent}</aside>

      {/* Mobile drawer */}
      {mobileNav && (
        <div
          className="fixed inset-0 z-50 flex bg-black/60 md:hidden"
          onClick={(e) => e.target === e.currentTarget && setMobileNav(false)}
        >
          <aside className="w-[260px] border-r border-white/[0.08]">{SidebarContent}</aside>
        </div>
      )}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-white/[0.08] px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNav(true)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-dash-text-2 hover:bg-dash-raised md:hidden"
              aria-label="Menü"
            >
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <span className="font-mono text-[12px] text-dash-muted">Cloudflare D1</span>
          </div>
          <GhostBtn onClick={downloadBackup} className="h-8 px-3 text-[12px]">
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>JSON yedek</span>
          </GhostBtn>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-6 md:p-8">
          {toast && (
            <div
              role="status"
              className={`mb-6 rounded-lg border px-4 py-2.5 text-[13px] ${
                toast.type === 'err'
                  ? 'border-[#e5484d]/40 bg-[#e5484d]/10 text-[#f28b8e]'
                  : 'border-[#4cc38a]/30 bg-[#4cc38a]/10 text-[#7be0b0]'
              }`}
            >
              {toast.text}
            </div>
          )}

          {tab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-[28px] font-medium text-dash-text">Genel bakış</h1>
                <p className="mt-1 text-[14px] text-dash-muted">Seyir Games, YouTube ve KeskinDev içerik özeti</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {statCards.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => setTab(c.tab)}
                    className="cursor-pointer rounded-xl border border-white/[0.08] bg-dash-card p-5 text-left transition-colors duration-150 hover:border-white/20"
                  >
                    <div className="text-[13px] text-dash-muted">{c.label}</div>
                    <div className="mt-3 text-[32px] font-medium leading-none tabular-nums text-dash-text">
                      {c.value}
                    </div>
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-dash-card p-6">
                <h2 className="text-[16px] font-medium text-dash-text">Hızlı işlemler</h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  <PrimaryBtn onClick={() => setTab('games')}>Oyun ekle veya düzenle</PrimaryBtn>
                  <GhostBtn onClick={() => setTab('videos')}>YouTube videosu ekle</GhostBtn>
                  <GhostBtn onClick={() => setTab('blogs')}>Blog yazısı yaz</GhostBtn>
                  <GhostBtn onClick={() => setTab('settings')}>Site ve sosyal ayarlar</GhostBtn>
                </div>
              </div>
            </div>
          )}

          {tab === 'sections' && <SectionsTab settings={settings} onReload={loadAll} onToast={showToast} />}
          {tab === 'games' && <GamesTab games={games} onReload={loadAll} onToast={showToast} />}
          {tab === 'videos' && <VideosTab videos={videos} onReload={loadAll} onToast={showToast} />}
          {tab === 'apps' && <AppsTab apps={apps} onReload={loadAll} onToast={showToast} />}
          {tab === 'websites' && <WebsitesTab websites={websites} onReload={loadAll} onToast={showToast} />}
          {tab === 'blogs' && <BlogsTab blogs={blogs} onReload={loadAll} onToast={showToast} />}
          {tab === 'messages' && <MessagesTab messages={messages} onReload={loadAll} onToast={showToast} />}
          {tab === 'adkeys' && <AdKeysTab adKeys={adKeys} apps={apps} onReload={loadAll} onToast={showToast} />}
          {tab === 'settings' && <SettingsTab settings={settings} onReload={loadAll} onToast={showToast} />}
        </main>
      </div>
    </div>
  );
}
