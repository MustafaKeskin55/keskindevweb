/**
 * KeskinDev Cloudflare Worker & D1 SQL Dynamic Engine
 * Database ID: b4c9d5f7-c90e-4c2d-b1f0-577377bdaa56 (keskindev)
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  'Content-Type': 'application/json; charset=utf-8'
};


function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS_HEADERS, ...extraHeaders }
  });
}

function parseJsonArray(val) {
  if (Array.isArray(val)) return val;
  if (typeof val !== 'string' || !val.trim()) return [];
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return val.split('\n').map(s => s.trim()).filter(Boolean);
  }
}

function formatAppRow(row) {
  if (!row) return null;
  return {
    ...row,
    platforms: parseJsonArray(row.platforms),
    features: parseJsonArray(row.features),
    techStack: parseJsonArray(row.tech_stack),
    gallery: parseJsonArray(row.gallery),
    coverUrl: row.cover_url || '',
    videoUrl: row.video_url || '',
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    links: {
      playStore: row.play_store_url || '',
      appStore: row.app_store_url || '',
      webDemo: row.web_demo_url || ''
    },
    isActive: Boolean(row.is_active)
  };
}

function formatGameRow(row) {
  if (!row) return null;
  return {
    ...row,
    features: parseJsonArray(row.features),
    gallery: parseJsonArray(row.gallery)
  };
}

function formatBlogRow(row) {
  if (!row) return null;
  return {
    ...row,
    readTime: row.read_time || '5 dk okuma',
    tags: typeof row.tags === 'string' ? JSON.parse(row.tags || '[]') : (row.tags || []),
    date: row.published_at,
    coverGradient: row.cover_gradient,
    featured: Boolean(row.is_featured)
  };
}

// ==========================================
// CONTENT TYPES: GAMES & VIDEOS (auto-migrated)
// ==========================================

let schemaReady = false;
async function ensureSchema(env) {
  if (schemaReady || !env.DB) return;
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS games (
      id TEXT PRIMARY KEY, slug TEXT UNIQUE, title TEXT NOT NULL,
      studio TEXT DEFAULT 'Seyir Games', genre TEXT, age_range TEXT,
      short_description TEXT, description TEXT, cover_url TEXT, cover_color TEXT,
      play_url TEXT, store_url TEXT, video_url TEXT, status TEXT DEFAULT 'Yayında',
      is_featured INTEGER DEFAULT 0, sort_order INTEGER DEFAULT 0, is_active INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS videos (
      id TEXT PRIMARY KEY, title TEXT NOT NULL, platform TEXT DEFAULT 'YouTube',
      url TEXT NOT NULL, thumbnail_url TEXT, description TEXT,
      is_featured INTEGER DEFAULT 0, sort_order INTEGER DEFAULT 0, is_active INTEGER DEFAULT 1,
      published_at DATE, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS uploads (
      id TEXT PRIMARY KEY, mime_type TEXT NOT NULL, data TEXT NOT NULL,
      size INTEGER DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS websites (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, display_domain TEXT, url TEXT NOT NULL,
      category TEXT DEFAULT 'Web Platformu', module TEXT, status TEXT DEFAULT 'Canlı Sistem',
      description TEXT, no_iframe INTEGER DEFAULT 0, sort_order INTEGER DEFAULT 0, is_active INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`)
  ]);
  const migrations = [
    "ALTER TABLE games ADD COLUMN features TEXT DEFAULT '[]'",
    "ALTER TABLE games ADD COLUMN gallery TEXT DEFAULT '[]'",
    "ALTER TABLE apps ADD COLUMN cover_url TEXT DEFAULT ''",
    "ALTER TABLE apps ADD COLUMN video_url TEXT DEFAULT ''",
    "ALTER TABLE apps ADD COLUMN gallery TEXT DEFAULT '[]'"
  ];
  for (const sql of migrations) {
    try { await env.DB.prepare(sql).run(); } catch (_) {}
  }
  const countRow = await env.DB.prepare('SELECT COUNT(*) as c FROM games').first().catch(() => ({ c: 1 }));
  if ((countRow?.c || 0) === 0) {
    await env.DB.batch([
      env.DB.prepare(`INSERT OR IGNORE INTO games (id, slug, title, studio, genre, age_range, short_description, cover_color, play_url, status, is_featured, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
        'game-ada-medeniyeti', 'ada-medeniyeti', 'Ada Medeniyeti', 'Seyir Games', 'Web Oyunu', '7+',
        'Kendi adanı kur, kaynakları yönet ve medeniyetini büyüt. Kurulum gerektirmeden doğrudan tarayıcıda oynanır.',
        '#8bd17c', 'https://ada-medeniyeti.keskindev.online/', 'Yayında', 1, 1, 1
      ),
      env.DB.prepare(`INSERT OR IGNORE INTO games (id, slug, title, studio, genre, age_range, short_description, cover_color, play_url, status, is_featured, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
        'game-masalya', 'masalya', 'Masalya', 'Seyir Games', 'Mobil Oyun', '3–10 Yaş',
        'Seyir Games bünyesinde çocuklar için geliştirilen 2B ve 3B eğitici mobil oyun dünyası.',
        '#ffc53d', '', 'Geliştiriliyor', 0, 2, 1
      )
    ]);
  }
  const webCountRow = await env.DB.prepare('SELECT COUNT(*) as c FROM websites').first().catch(() => ({ c: 1 }));
  if ((webCountRow?.c || 0) === 0) {
    await env.DB.batch([
      env.DB.prepare(`INSERT OR IGNORE INTO websites (id, name, display_domain, url, category, module, status, description, no_iframe, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
        'site-mumin-pusulasi', 'Mümin Pusulası Web', 'muminpusulasi.keskindev.com', 'https://muminpusulasi.keskindev.com/',
        'Web Uygulaması', 'Vakit & Kıble Portalı', 'Canlı Sistem', 'Ezan vakitleri, namaz takvimi ve Mümin Pusulası resmi web portalı.', 1, 1, 1
      ),
      env.DB.prepare(`INSERT OR IGNORE INTO websites (id, name, display_domain, url, category, module, status, description, no_iframe, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
        'site-yonetimi', 'Site Yönetimi', 'siteyonetim.keskindev.com', 'https://siteyonetim.keskindev.com/',
        'SaaS & Otomasyon', 'Aidat, Kasa & Duyuru', 'Canlı Sistem', 'Apartman ve site aidat tahsilatı, kasa takibi ve dijital yönetim platformu.', 0, 2, 1
      ),
      env.DB.prepare(`INSERT OR IGNORE INTO websites (id, name, display_domain, url, category, module, status, description, no_iframe, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
        'site-organik-tarim', 'Organik Tarım', 'projectorganiktarim.keskindev.com', 'https://projectorganiktarim.keskindev.com/',
        'Web Platformu', 'Ürün & Süreç Vitrini', 'Canlı Sistem', 'Tarım ve organik üretim süreçleri için modern kurumsal web platformu.', 0, 3, 1
      ),
      env.DB.prepare(`INSERT OR IGNORE INTO websites (id, name, display_domain, url, category, module, status, description, no_iframe, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
        'site-ticko', 'TİCKO Web', 'ticko.keskindev.com', 'https://ticko.keskindev.com/',
        'Üretkenlik', 'Co-Focus & Notlar', 'Canlı Sistem', 'TİCKO odaklanma ve görev yönetimi platformunun web arayüzü.', 0, 4, 1
      ),
      env.DB.prepare(`INSERT OR IGNORE INTO websites (id, name, display_domain, url, category, module, status, description, no_iframe, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
        'site-stokbi', 'Stokbi Web', 'stokbi · bulut web paneli', 'https://stokbi-web.mustafakeskin2655.workers.dev/',
        'Stok & Envanter', 'Stok & Envanter Paneli', 'Canlı Sistem', 'Tarayıcıdan anlık stok ve envanter yönetimi için Stokbi web paneli.', 0, 5, 1
      )
    ]);
  }
  schemaReady = true;
}

const CONTENT_TYPES = {
  games: {
    table: 'games', prefix: 'game',
    fields: ['slug', 'title', 'studio', 'genre', 'age_range', 'short_description', 'description', 'features', 'gallery', 'cover_url', 'cover_color', 'play_url', 'store_url', 'video_url', 'status', 'is_featured', 'sort_order', 'is_active'],
    required: ['title'],
    order: 'is_featured DESC, sort_order ASC, created_at DESC'
  },
  videos: {
    table: 'videos', prefix: 'vid',
    fields: ['title', 'platform', 'url', 'thumbnail_url', 'description', 'is_featured', 'sort_order', 'is_active', 'published_at'],
    required: ['title', 'url'],
    order: 'is_featured DESC, sort_order ASC, published_at DESC, created_at DESC'
  },
  websites: {
    table: 'websites', prefix: 'site',
    fields: ['name', 'display_domain', 'url', 'category', 'module', 'status', 'description', 'no_iframe', 'sort_order', 'is_active'],
    required: ['name', 'url'],
    order: 'sort_order ASC, created_at ASC'
  }
};

const BOOL_FIELDS = new Set(['is_featured', 'is_active', 'no_iframe']);
const JSON_ARRAY_FIELDS = new Set(['features', 'gallery']);

function slugify(s) {
  const map = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u' };
  return String(s || '').toLowerCase().replace(/[çğıöşü]/g, c => map[c]).replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function normalizeContent(type, body) {
  const out = {};
  for (const f of type.fields) {
    let v = body[f];
    if (BOOL_FIELDS.has(f)) v = v === undefined ? (f === 'is_active' ? 1 : 0) : (v === true || v === 1 || v === '1' || v === 'on' ? 1 : 0);
    else if (f === 'sort_order') v = parseInt(v, 10) || 0;
    else if (JSON_ARRAY_FIELDS.has(f)) v = JSON.stringify(parseJsonArray(v));
    else v = v == null ? '' : String(v).trim();
    out[f] = v;
  }
  if ('slug' in out && !out.slug) out.slug = slugify(out.title) || type.prefix + '-' + Date.now();
  return out;
}

const DEFAULT_YT_CHANNEL_ID = 'UCTYThv6r5xXn78DlCOGKjIg';

function extractYoutubeChannelId(url) {
  const m = String(url || '').match(/\/channel\/(UC[\w-]+)/i);
  return m ? m[1] : DEFAULT_YT_CHANNEL_ID;
}

function extractYoutubeVideoId(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
  return m ? m[1] : '';
}

function decodeXml(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

async function fetchYoutubeRssVideos(channelId) {
  try {
    const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
    const res = await fetch(rssUrl, { cf: { cacheTtl: 1800, cacheEverything: true } });
    if (!res.ok) return [];
    const xml = await res.text();
    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
    return entries.slice(0, 10).map((entry) => {
      const videoId = (entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1] || '';
      const title = decodeXml((entry.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
      const published = (entry.match(/<published>([^<]+)<\/published>/) || [])[1] || '';
      const rawDesc = decodeXml((entry.match(/<media:description>([\s\S]*?)<\/media:description>/) || [])[1] || '');
      const firstLine = rawDesc.split('\n').map((s) => s.trim()).find(Boolean) || '';
      const description = firstLine.length > 160 ? firstLine.slice(0, 157) + '...' : firstLine;
      return {
        id: 'yt-' + videoId,
        title,
        platform: 'YouTube',
        url: `https://www.youtube.com/watch?v=${videoId}`,
        thumbnail_url: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        description,
        is_featured: 0,
        sort_order: 100,
        is_active: 1,
        published_at: published.slice(0, 10),
        source: 'youtube-rss'
      };
    }).filter((v) => v.id !== 'yt-' && v.title);
  } catch (_) {
    return [];
  }
}

async function handleContentRoutes(pathname, method, request, env, isAdmin) {
  const m = pathname.match(/^\/api\/(public|admin)\/(games|videos|websites)(?:\/([^\/]+))?$/);
  if (!m) return null;
  const [, scope, key, id] = m;
  if ((scope === 'admin') !== isAdmin) return null;
  const type = CONTENT_TYPES[key];
  await ensureSchema(env);

  if (method === 'GET' && !id) {
    const where = scope === 'public' ? 'WHERE is_active = 1' : '';
    const { results } = await env.DB.prepare(`SELECT * FROM ${type.table} ${where} ORDER BY ${type.order}`).all();
    const manual = results || [];

    if (scope === 'public' && key === 'videos') {
      const ytRow = await env.DB.prepare("SELECT value FROM settings WHERE key = 'social_youtube'").first().catch(() => null);
      const channelId = extractYoutubeChannelId(ytRow?.value);
      const rssVideos = await fetchYoutubeRssVideos(channelId);
      const seenIds = new Set(manual.map((v) => extractYoutubeVideoId(v.url)).filter(Boolean));
      const merged = [
        ...manual,
        ...rssVideos.filter((v) => !seenIds.has(extractYoutubeVideoId(v.url)))
      ];
      if (merged.length > 0 && !merged.some((v) => Boolean(v.is_featured))) {
        merged[0] = { ...merged[0], is_featured: 1 };
      }
      return jsonResponse({ success: true, data: merged });
    }

    return jsonResponse({ success: true, data: key === 'games' ? manual.map(formatGameRow) : manual });
  }
  if (scope === 'public' && method === 'GET' && id && key === 'games') {
    const row = await env.DB.prepare('SELECT * FROM games WHERE (slug = ? OR id = ?) AND is_active = 1').bind(id, id).first();
    if (!row) return jsonResponse({ success: false, error: 'Oyun bulunamadı' }, 404);
    return jsonResponse({ success: true, data: formatGameRow(row) });
  }
  if (scope === 'public') return null;

  if (method === 'POST' && !id) {
    const body = await request.json();
    const data = normalizeContent(type, body);
    for (const r of type.required) if (!data[r]) return jsonResponse({ error: 'Zorunlu alan eksik: ' + r }, 400);
    const newId = type.prefix + '-' + Date.now();
    const cols = ['id', ...type.fields];
    await env.DB.prepare(`INSERT INTO ${type.table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`)
      .bind(newId, ...type.fields.map(f => data[f])).run();
    return jsonResponse({ success: true, id: newId, message: 'Kaydedildi' }, 201);
  }
  if (method === 'PUT' && id) {
    const body = await request.json();
    const data = normalizeContent(type, body);
    for (const r of type.required) if (!data[r]) return jsonResponse({ error: 'Zorunlu alan eksik: ' + r }, 400);
    await env.DB.prepare(`UPDATE ${type.table} SET ${type.fields.map(f => f + ' = ?').join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`)
      .bind(...type.fields.map(f => data[f]), id).run();
    return jsonResponse({ success: true, message: 'Güncellendi' });
  }
  if (method === 'DELETE' && id) {
    await env.DB.prepare(`DELETE FROM ${type.table} WHERE id = ?`).bind(id).run();
    return jsonResponse({ success: true, message: 'Silindi' });
  }
  return null;
}

// ==========================================
// SECURITY: RATE LIMITING & CRYPTOGRAPHIC AUTH
// ==========================================

const failedLoginAttempts = new Map();

function checkLoginRateLimit(clientIp) {
  const record = failedLoginAttempts.get(clientIp);
  if (!record) return { allowed: true };
  if (record.lockedUntil && record.lockedUntil > Date.now()) {
    const remainingMins = Math.ceil((record.lockedUntil - Date.now()) / 60000);
    return { allowed: false, remainingMins };
  }
  if (record.lockedUntil && record.lockedUntil <= Date.now()) {
    failedLoginAttempts.delete(clientIp);
    return { allowed: true };
  }
  return { allowed: true };
}

function recordFailedLogin(clientIp) {
  const record = failedLoginAttempts.get(clientIp) || { count: 0 };
  record.count += 1;
  if (record.count >= 5) {
    record.lockedUntil = Date.now() + 15 * 60 * 1000; // 15 dakika güvenlik kilidi
  }
  failedLoginAttempts.set(clientIp, record);
}

function resetFailedLogin(clientIp) {
  failedLoginAttempts.delete(clientIp);
}

async function getAdminSecret(env) {
  try {
    const passRow = await env.DB.prepare("SELECT value FROM settings WHERE key = 'admin_passcode'").first();
    return passRow?.value || env.ADMIN_SECRET || 'kd_sec_fallback_key_2026';
  } catch (e) {
    return env.ADMIN_SECRET || 'kd_sec_fallback_key_2026';
  }
}

async function hmacSha256(message, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function createAdminToken(secret) {
  const ts = Date.now();
  const nonce = crypto.randomUUID().replace(/-/g, '');
  const payload = `${ts}.${nonce}`;
  const sig = await hmacSha256(payload, secret);
  return `${payload}.${sig}`;
}

async function verifyAdminAuth(request, env) {
  const authHeader = request.headers.get('Authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/, '').trim();
  if (!token) return false;

  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const [tsStr, nonce, clientSig] = parts;
  const ts = parseInt(tsStr, 10);
  if (isNaN(ts)) return false;

  // Oturum süresi: Maksimum 7 gün
  if (Date.now() - ts > 7 * 24 * 60 * 60 * 1000) return false;

  const secret = await getAdminSecret(env);
  const payload = `${tsStr}.${nonce}`;
  const expectedSig = await hmacSha256(payload, secret);

  if (expectedSig.length !== clientSig.length) return false;
  let diff = 0;
  for (let i = 0; i < clientSig.length; i++) {
    diff |= clientSig.charCodeAt(i) ^ expectedSig.charCodeAt(i);
  }
  return diff === 0;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const method = request.method.toUpperCase();

    // Handle CORS Preflight
    if (method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    const pathname = url.pathname;

    // ==========================================
    // 1. PUBLIC API ROUTES
    // ==========================================

    // ----------------------------------------------------
    // DİNAMİK /app-ads.txt (AdMob Resmi Doğrulama - 100% Dynamic SQL)
    // ----------------------------------------------------
    if (pathname === '/app-ads.txt' && method === 'GET') {
      try {
        const { results } = await env.DB.prepare(
          "SELECT network, ad_unit_id FROM ad_keys WHERE status = 'active'"
        ).all();

        const lines = new Set();
        (results || []).forEach(r => {
          const unitId = (r.ad_unit_id || '').trim();
          const match = unitId.match(/pub-(\d+)/);
          if (match) {
            lines.add(`google.com, pub-${match[1]}, DIRECT, f08c47fec0942fa0`);
          } else if (unitId.startsWith('pub-')) {
            lines.add(`google.com, ${unitId}, DIRECT, f08c47fec0942fa0`);
          }
        });

        let content = Array.from(lines).join('\n');
        if (content) content += '\n';

        return new Response(content, {
          status: 200,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Access-Control-Allow-Origin': '*'
          }
        });
      } catch (err) {
        return new Response('# Error generating app-ads.txt\n', {
          status: 500,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    }

    // ----------------------------------------------------
    // DİNAMİK /api/config (Mümin Pusulası ve Uygulama Ayarları)
    // ----------------------------------------------------
    if ((pathname === '/api/config' || pathname === '/api/public/config') && method === 'GET') {
      try {
        const bannerRow = await env.DB.prepare(
          "SELECT ad_unit_id FROM ad_keys WHERE (unit_type LIKE '%Banner%' OR unit_type LIKE '%banner%') AND status = 'active' ORDER BY updated_at DESC"
        ).first();

        const activeBannerId = bannerRow?.ad_unit_id || 'ca-app-pub-1095649040834648/6353100367';

        return jsonResponse({
          adsEnabled: true,
          bannerAdUnitId: activeBannerId,
          ramazanMode: false,
          prayerApiUrl: 'https://api.aladhan.com/',
          quranApiUrl: 'https://api.quran.com/api/v4/',
          audioCdnUrl: 'https://download.quranicaudio.com/quran/',
          deletedWallpaperIds: ['wp_kabe_gece'],
          customWallpapers: []
        });
      } catch (err) {
        return jsonResponse({
          adsEnabled: true,
          bannerAdUnitId: 'ca-app-pub-1095649040834648/6353100367',
          ramazanMode: false,
          prayerApiUrl: 'https://api.aladhan.com/',
          quranApiUrl: 'https://api.quran.com/api/v4/',
          audioCdnUrl: 'https://download.quranicaudio.com/quran/',
          deletedWallpaperIds: ['wp_kabe_gece'],
          customWallpapers: []
        });
      }
    }

    // Live Real Stats
    if (pathname === '/api/public/stats' && method === 'GET') {
      try {
        const totalAppsRow = await env.DB.prepare('SELECT COUNT(*) as count FROM apps WHERE is_active = 1').first();
        const totalBlogsRow = await env.DB.prepare('SELECT COUNT(*) as count FROM blogs').first();
        const { results: apps } = await env.DB.prepare('SELECT platforms, tech_stack FROM apps WHERE is_active = 1').all();

        const platformSet = new Set();
        const techSet = new Set();

        (apps || []).forEach(a => {
          try {
            const pList = JSON.parse(a.platforms || '[]');
            pList.forEach(p => platformSet.add(p));
          } catch (_) {}

          try {
            const tList = JSON.parse(a.tech_stack || '[]');
            tList.forEach(t => techSet.add(t));
          } catch (_) {}
        });

        return jsonResponse({
          success: true,
          data: {
            totalApps: totalAppsRow?.count || 0,
            totalBlogs: totalBlogsRow?.count || 0,
            platformCount: platformSet.size || 4,
            platforms: Array.from(platformSet),
            techList: Array.from(techSet),
            systemStatus: 'Cloudflare D1 Aktif & Canlı'
          }
        });
      } catch (err) {
        return jsonResponse({ success: false, error: err.message }, 500);
      }
    }

    // Public Media (Uploaded Images from D1)
    if (pathname.startsWith('/api/media/') && method === 'GET') {
      const id = pathname.replace('/api/media/', '').trim();
      try {
        await ensureSchema(env);
        const row = await env.DB.prepare('SELECT mime_type, data FROM uploads WHERE id = ?').bind(id).first();
        if (!row) return new Response('Not Found', { status: 404 });
        const bin = atob(row.data);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new Response(bytes, {
          status: 200,
          headers: {
            'Content-Type': row.mime_type,
            'Cache-Control': 'public, max-age=31536000, immutable',
            'Access-Control-Allow-Origin': '*'
          }
        });
      } catch (_) {
        return new Response('Error', { status: 500 });
      }
    }

    // Public Apps
    if (pathname === '/api/public/apps' && method === 'GET') {
      try {
        await ensureSchema(env);
        const { results } = await env.DB.prepare('SELECT * FROM apps WHERE is_active = 1 ORDER BY created_at ASC').all();
        return jsonResponse({ success: true, data: (results || []).map(formatAppRow) });
      } catch (err) {
        return jsonResponse({ success: false, error: err.message }, 500);
      }
    }

    // Public Single App by Slug or ID
    if (pathname.startsWith('/api/public/apps/') && method === 'GET') {
      const slug = decodeURIComponent(pathname.replace('/api/public/apps/', '').trim());
      try {
        await ensureSchema(env);
        const row = await env.DB.prepare('SELECT * FROM apps WHERE (slug = ? OR id = ?) AND is_active = 1').bind(slug, slug).first();
        if (!row) return jsonResponse({ success: false, error: 'Proje bulunamadı.' }, 404);
        return jsonResponse({ success: true, data: formatAppRow(row) });
      } catch (err) {
        return jsonResponse({ success: false, error: err.message }, 500);
      }
    }

    // Public Blogs
    if (pathname === '/api/public/blogs' && method === 'GET') {
      try {
        const { results } = await env.DB.prepare('SELECT * FROM blogs ORDER BY published_at DESC').all();
        return jsonResponse({ success: true, data: (results || []).map(formatBlogRow) });
      } catch (err) {
        return jsonResponse({ success: false, error: err.message }, 500);
      }
    }

    // Public Single Blog by Slug
    if (pathname.startsWith('/api/public/blogs/') && method === 'GET') {
      const slug = pathname.replace('/api/public/blogs/', '').trim();
      try {
        const row = await env.DB.prepare('SELECT * FROM blogs WHERE slug = ?').bind(slug).first();
        if (!row) return jsonResponse({ success: false, error: 'Yazı bulunamadı.' }, 404);
        return jsonResponse({ success: true, data: formatBlogRow(row) });
      } catch (err) {
        return jsonResponse({ success: false, error: err.message }, 500);
      }
    }

    // Public Settings
    if (pathname === '/api/public/settings' && method === 'GET') {
      try {
        const { results } = await env.DB.prepare('SELECT key, value FROM settings').all();
        const map = {};
        (results || []).forEach(r => { map[r.key] = r.value; });

        let parsedServices = [];
        let parsedSections = {};
        try {
          parsedServices = map.services_json ? JSON.parse(map.services_json) : [];
        } catch (_) {}
        try {
          parsedSections = map.site_sections_json ? JSON.parse(map.site_sections_json) : {};
        } catch (_) {}

        return jsonResponse({
          success: true,
          data: {
            companyName: map.company_name || 'KeskinDev',
            legalName: map.company_name || 'KeskinDev',
            slogan: map.slogan || 'Yarının Teknolojisini Bugün İnşa Ediyoruz',
            description: map.description || 'Modern mobil, SaaS ve kurumsal yazılımlar geliştiren yenilikçi teknoloji kuruluşu.',
            hero: {
              badge: map.hero_badge || 'Yazılım & Dijital Ürün Stüdyosu',
              title: map.hero_title || 'Geleceğe yön veren, güvenilir ve yüksek performanslı yazılımlar',
              titleHighlight: map.hero_title_highlight || 'yüksek performanslı',
              subtitle: map.hero_subtitle || 'Yenilikçi mobil uygulamalar, SaaS ve kurumsal yönetim yazılımları geliştiriyoruz.',
              btnPrimaryText: map.hero_btn_primary_text || 'Ürünleri İncele',
              btnPrimaryLink: map.hero_btn_primary_link || '#products',
              btnSecondaryText: map.hero_btn_secondary_text || 'Mühendislik Notları',
              btnSecondaryLink: map.hero_btn_secondary_link || '/blog'
            },
            services: parsedServices,
            sections: parsedSections,
            branding: {
              logoUrl: map.branding_logo_url || '/assets/logo.svg',
              faviconUrl: map.branding_favicon_url || '/assets/favicon.svg',
              ogImage: map.branding_og_image || '/assets/logo.svg'
            },
            contact: {
              email: map.contact_email || 'iletisim@keskindev.com',
              phone: map.contact_phone || '+90 (555) 000 00 00',
              address: map.contact_address || 'Kayseri, Türkiye'
            },
            social: {
              github: map.social_github || '',
              playStore: map.social_playstore || '',
              twitter: (!map.social_twitter || map.social_twitter === 'https://twitter.com/keskindev') ? 'https://x.com/keskindevv' : map.social_twitter,
              linkedin: (!map.social_linkedin || map.social_linkedin === 'https://linkedin.com/company/keskindev') ? 'https://www.linkedin.com/in/mustafakeskin5522967/' : map.social_linkedin,
              youtube: map.social_youtube || 'https://www.youtube.com/channel/UCTYThv6r5xXn78DlCOGKjIg',
              instagram: map.social_instagram || '',
              tiktok: map.social_tiktok || ''
            },
            home: {
              title: map.home_title || 'Oyun, yazılım ve dijital ürün stüdyosu',
              subtitle: map.home_subtitle || 'Seyir Games çatısında web ve mobil oyunlar, KeskinDev tarafında ise mobil uygulamalar, otomasyon sistemleri ve dijital içerikler geliştiriyoruz.',
              ctaText: map.home_cta_text || 'Projeleri incele',
              studioName: map.studio_name || 'Seyir Games',
              studioText: map.studio_text || 'Seyir Games, KeskinDev bünyesinde çocuklar ve tüm oyuncular için hızlı, renkli ve her cihazdan erişilebilen web oyunları geliştiren oyun stüdyosudur.',
              studioLogo: map.studio_logo_url || ''
            },
            geo: {
              region: map.geo_region || 'TR-38',
              placename: map.geo_placename || 'Kayseri, Türkiye',
              latitude: parseFloat(map.geo_latitude) || 38.7205,
              longitude: parseFloat(map.geo_longitude) || 35.4826
            },
            seo: {
              title: map.seo_title || 'KeskinDev | Seyir Games ve web oyunları',
              description: map.seo_description || 'KeskinDev; Mümin Pusulası, Site Yönetimi ve Ticko gibi mobil uygulamalar, SaaS ve kurumsal yazılımlar geliştiren teknoloji kuruluşu.',
              metaKeywords: map.seo_keywords || 'keskindev, mümin pusulası, site yönetimi, ticko'
            },
            footer: {
              desc: map.footer_desc || 'Yenilikçi dijital ürünleri geliştiren kullanıcı odaklı modern teknoloji kuruluşu.',
              copyright: map.footer_copyright || '© 2026 KeskinDev. Tüm hakları saklıdır.'
            }
          }
        });
      } catch (err) {
        return jsonResponse({ success: false, error: err.message }, 500);
      }
    }

    // Public Games, Videos & Websites
    if (pathname.startsWith('/api/public/games') || pathname.startsWith('/api/public/videos') || pathname.startsWith('/api/public/websites')) {
      try {
        const res = await handleContentRoutes(pathname, method, request, env, false);
        if (res) return res;
      } catch (err) {
        return jsonResponse({ success: false, error: err.message }, 500);
      }
    }

    // Public Contact Form
    if (pathname === '/api/public/contact' && method === 'POST') {
      try {
        const body = await request.json();
        const { name, email, phone, subject, message } = body;

        if (!name || !email || !message) {
          return jsonResponse({ error: 'Lütfen zorunlu alanları (Ad, E-posta, Mesaj) doldurunuz.' }, 400);
        }

        const id = 'msg-' + Date.now();
        const clientIp = request.headers.get('cf-connecting-ip') || '127.0.0.1';

        await env.DB.prepare(`
          INSERT INTO messages (id, name, email, phone, subject, message, status, ip_address)
          VALUES (?, ?, ?, ?, ?, ?, 'new', ?)
        `).bind(id, name, email, phone || '', subject || '', message, clientIp).run();

        return jsonResponse({ success: true, message: 'Mesajınız başarıyla iletildi. En kısa sürede geri dönüş yapılacaktır.' }, 201);
      } catch (err) {
        return jsonResponse({ error: 'Mesaj gönderilemedi: ' + err.message }, 500);
      }
    }

    // ==========================================
    // 2. ADMIN AUTHENTICATION
    // ==========================================

    // Admin Login (Rate-limited & Cryptographically Signed)
    if (pathname === '/api/admin/auth/login' && method === 'POST') {
      try {
        const clientIp = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || '127.0.0.1';
        const rateCheck = checkLoginRateLimit(clientIp);
        if (!rateCheck.allowed) {
          return jsonResponse({
            error: `Güvenlik kilidi: Çok fazla başarısız giriş denemesi. Lütfen ${rateCheck.remainingMins} dakika sonra tekrar deneyin.`
          }, 429);
        }

        const { passcode } = await request.json();
        if (!passcode) {
          return jsonResponse({ error: 'Lütfen PIN kodunuzu girin.' }, 400);
        }

        const passRow = await env.DB.prepare("SELECT value FROM settings WHERE key = 'admin_passcode'").first();
        const validPass = passRow?.value;
        if (!validPass) {
          return jsonResponse({ error: 'Sistem yöneticisi şifresi yapılandırılmamış.' }, 500);
        }

        if (passcode.trim() === validPass.trim()) {
          resetFailedLogin(clientIp);
          const token = await createAdminToken(validPass.trim());
          return jsonResponse({ success: true, message: 'Giriş başarılı.', token });
        } else {
          recordFailedLogin(clientIp);
          return jsonResponse({ error: 'Hatalı yönetici şifresi!' }, 401);
        }
      } catch (err) {
        return jsonResponse({ error: 'Giriş yapılamadı: ' + err.message }, 500);
      }
    }

    // Admin Auth Verify
    if (pathname === '/api/admin/auth/verify' && method === 'GET') {
      const isAuth = await verifyAdminAuth(request, env);
      if (isAuth) {
        return jsonResponse({ success: true, authenticated: true });
      }
      return jsonResponse({ error: 'Yetkilendirme geçersiz veya süresi dolmuş.' }, 401);
    }

    // Admin Logout
    if (pathname === '/api/admin/auth/logout' && method === 'POST') {
      return jsonResponse({ success: true, message: 'Oturum sonlandırıldı.' });
    }

    // ==========================================
    // 3. ADMIN PROTECTED ROUTES
    // ==========================================

    if (pathname.startsWith('/api/admin/')) {
      const isAuth = await verifyAdminAuth(request, env);
      if (!isAuth) {
        return jsonResponse({ error: 'Yetkisiz erişim. Lütfen giriş yapın.' }, 401);
      }

      // Admin Games, Videos & Websites
      if (pathname.startsWith('/api/admin/games') || pathname.startsWith('/api/admin/videos') || pathname.startsWith('/api/admin/websites')) {
        try {
          const res = await handleContentRoutes(pathname, method, request, env, true);
          if (res) return res;
        } catch (err) {
          return jsonResponse({ error: 'İşlem başarısız: ' + err.message }, 500);
        }
      }

      // Admin Stats
      if (pathname === '/api/admin/stats' && method === 'GET') {
        try {
          await ensureSchema(env);
          const totalGames = (await env.DB.prepare('SELECT COUNT(*) as count FROM games').first())?.count || 0;
          const totalVideos = (await env.DB.prepare('SELECT COUNT(*) as count FROM videos').first())?.count || 0;
          const totalWebsites = (await env.DB.prepare('SELECT COUNT(*) as count FROM websites').first())?.count || 0;
          const totalApps = (await env.DB.prepare('SELECT COUNT(*) as count FROM apps').first())?.count || 0;
          const totalBlogs = (await env.DB.prepare('SELECT COUNT(*) as count FROM blogs').first())?.count || 0;
          const totalAdKeys = (await env.DB.prepare('SELECT COUNT(*) as count FROM ad_keys').first())?.count || 0;
          const activeAdKeys = (await env.DB.prepare("SELECT COUNT(*) as count FROM ad_keys WHERE status = 'active'").first())?.count || 0;
          const unreadMessages = (await env.DB.prepare("SELECT COUNT(*) as count FROM messages WHERE status = 'new'").first())?.count || 0;

          return jsonResponse({
            success: true,
            data: { totalApps, totalBlogs, totalAdKeys, activeAdKeys, unreadMessages, totalGames, totalVideos, totalWebsites }
          });
        } catch (err) {
          return jsonResponse({ success: false, error: err.message }, 500);
        }
      }

      // Ad Keys: GET
      if (pathname === '/api/admin/ad-keys' && method === 'GET') {
        try {
          const { results } = await env.DB.prepare('SELECT * FROM ad_keys ORDER BY created_at DESC').all();
          const data = (results || []).map(r => ({
            id: r.id,
            appId: r.app_id,
            appName: r.app_name,
            network: r.network,
            platform: r.platform,
            unitType: r.unit_type,
            adUnitId: r.ad_unit_id,
            testMode: Boolean(r.test_mode),
            status: r.status,
            notes: r.notes,
            createdAt: r.created_at
          }));
          return jsonResponse({ success: true, data });
        } catch (err) {
          return jsonResponse({ success: false, error: err.message }, 500);
        }
      }

      // Ad Keys: POST
      if (pathname === '/api/admin/ad-keys' && method === 'POST') {
        try {
          const body = await request.json();
          const { appId, appName, network, platform, unitType, adUnitId, testMode, status, notes } = body;

          if (!appId || !network || !platform || !unitType || !adUnitId) {
            return jsonResponse({ error: 'Tüm zorunlu alanları doldurun.' }, 400);
          }

          const id = 'key-' + Date.now();
          await env.DB.prepare(`
            INSERT INTO ad_keys (id, app_id, app_name, network, platform, unit_type, ad_unit_id, test_mode, status, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).bind(id, appId, appName || appId, network, platform, unitType, adUnitId.trim(), testMode ? 1 : 0, status || 'active', notes || '').run();

          return jsonResponse({ success: true, message: 'Reklam kimliği Cloudflare D1 kasasına kaydedildi.', id }, 201);
        } catch (err) {
          return jsonResponse({ error: 'Kayıt başarısız: ' + err.message }, 500);
        }
      }

      // Ad Keys: PUT (Update)
      if (pathname.match(/^\/api\/admin\/ad-keys\/[^\/]+$/) && method === 'PUT') {
        const id = pathname.split('/')[4];
        try {
          const body = await request.json();
          const { appId, appName, network, platform, unitType, adUnitId, testMode, status, notes } = body;

          if (!appId || !network || !platform || !unitType || !adUnitId) {
            return jsonResponse({ error: 'Tüm zorunlu alanları doldurun.' }, 400);
          }

          await env.DB.prepare(`
            UPDATE ad_keys 
            SET app_id = ?, app_name = ?, network = ?, platform = ?, unit_type = ?, ad_unit_id = ?, test_mode = ?, status = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `).bind(appId, appName || appId, network, platform, unitType, adUnitId.trim(), testMode ? 1 : 0, status || 'active', notes || '', id).run();

          return jsonResponse({ success: true, message: 'Reklam kimliği güncellendi.' });
        } catch (err) {
          return jsonResponse({ error: 'Güncelleme hatası: ' + err.message }, 500);
        }
      }

      // Ad Keys: Toggle Status
      if (pathname.match(/^\/api\/admin\/ad-keys\/[^\/]+\/toggle$/) && method === 'PATCH') {
        const id = pathname.split('/')[4];
        try {
          await env.DB.prepare("UPDATE ad_keys SET status = CASE WHEN status = 'active' THEN 'paused' ELSE 'active' END WHERE id = ?").bind(id).run();
          return jsonResponse({ success: true, message: 'Durum güncellendi.' });
        } catch (err) {
          return jsonResponse({ error: 'Güncelleme hatası: ' + err.message }, 500);
        }
      }

      // Ad Keys: DELETE
      if (pathname.match(/^\/api\/admin\/ad-keys\/[^\/]+$/) && method === 'DELETE') {
        const id = pathname.split('/')[4];
        try {
          await env.DB.prepare('DELETE FROM ad_keys WHERE id = ?').bind(id).run();
          return jsonResponse({ success: true, message: 'Reklam kimliği kasadan silindi.' });
        } catch (err) {
          return jsonResponse({ error: 'Silme hatası: ' + err.message }, 500);
        }
      }

      // Admin Image Upload -> D1 uploads table
      if (pathname === '/api/admin/upload' && method === 'POST') {
        try {
          await ensureSchema(env);
          const body = await request.json();
          let mimeType = body.mimeType || '';
          let base64 = body.data || '';
          if (body.dataUrl && typeof body.dataUrl === 'string') {
            const m = body.dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
            if (!m) return jsonResponse({ error: 'Geçersiz görsel formatı.' }, 400);
            mimeType = m[1];
            base64 = m[2];
          }
          if (!mimeType.startsWith('image/') || !base64) {
            return jsonResponse({ error: 'Sadece görsel dosyaları yüklenebilir.' }, 400);
          }
          const approxSize = Math.floor((base64.length * 3) / 4);
          if (approxSize > 1.5 * 1024 * 1024) {
            return jsonResponse({ error: 'Görsel boyutu 1.5 MB sınırını aşıyor.' }, 400);
          }
          const id = 'img-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
          await env.DB.prepare('INSERT INTO uploads (id, mime_type, data, size) VALUES (?, ?, ?, ?)')
            .bind(id, mimeType, base64, approxSize).run();
          return jsonResponse({ success: true, id, url: '/api/media/' + id }, 201);
        } catch (err) {
          return jsonResponse({ error: 'Görsel yüklenemedi: ' + err.message }, 500);
        }
      }

      // Apps: GET
      if (pathname === '/api/admin/apps' && method === 'GET') {
        try {
          await ensureSchema(env);
          const { results } = await env.DB.prepare('SELECT * FROM apps ORDER BY created_at ASC').all();
          return jsonResponse({ success: true, data: (results || []).map(formatAppRow) });
        } catch (err) {
          return jsonResponse({ success: false, error: err.message }, 500);
        }
      }

      // Apps: POST
      if (pathname === '/api/admin/apps' && method === 'POST') {
        try {
          await ensureSchema(env);
          const body = await request.json();
          const { id, name, slug, tagline, category, platforms, status, shortDescription, fullDescription, features, techStack, links, coverUrl, videoUrl, gallery, isActive } = body;
          if (!name || !category) {
            return jsonResponse({ error: 'Uygulama adı ve kategori zorunludur.' }, 400);
          }

          const appId = id || (slug || slugify(name)) || 'app-' + Date.now();
          const safeSlug = slug || appId;
          const pList = Array.isArray(platforms) ? platforms : (typeof platforms === 'string' ? platforms.split(',').map(s => s.trim()).filter(Boolean) : []);
          const fList = parseJsonArray(features);
          const tList = Array.isArray(techStack) ? techStack : (typeof techStack === 'string' ? techStack.split(',').map(s => s.trim()).filter(Boolean) : []);
          const gList = parseJsonArray(gallery);

          await env.DB.prepare(`
            INSERT INTO apps (
              id, name, slug, tagline, category, platforms, status,
              short_description, full_description, features, tech_stack,
              play_store_url, app_store_url, web_demo_url, cover_url, video_url, gallery, is_active
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).bind(
            appId, name, safeSlug, tagline || '', category,
            JSON.stringify(pList), status || 'Yayında',
            shortDescription || '', fullDescription || '',
            JSON.stringify(fList), JSON.stringify(tList),
            links?.playStore || '', links?.appStore || '', links?.webDemo || '',
            coverUrl || '', videoUrl || '', JSON.stringify(gList),
            isActive !== undefined ? (isActive ? 1 : 0) : 1
          ).run();

          return jsonResponse({ success: true, message: 'Yeni proje kaydedildi.', id: appId }, 201);
        } catch (err) {
          return jsonResponse({ error: 'Proje kaydedilemedi: ' + err.message }, 500);
        }
      }

      // Apps: PUT
      if (pathname.match(/^\/api\/admin\/apps\/[^\/]+$/) && method === 'PUT') {
        const id = pathname.split('/')[4];
        try {
          await ensureSchema(env);
          const body = await request.json();
          const { name, slug, tagline, category, platforms, status, shortDescription, fullDescription, features, techStack, links, coverUrl, videoUrl, gallery, isActive } = body;
          const pList = Array.isArray(platforms) ? platforms : (typeof platforms === 'string' ? platforms.split(',').map(s => s.trim()).filter(Boolean) : []);
          const fList = parseJsonArray(features);
          const tList = Array.isArray(techStack) ? techStack : (typeof techStack === 'string' ? techStack.split(',').map(s => s.trim()).filter(Boolean) : []);
          const gList = parseJsonArray(gallery);

          await env.DB.prepare(`
            UPDATE apps SET
              name = ?, slug = ?, tagline = ?, category = ?, platforms = ?, status = ?,
              short_description = ?, full_description = ?, features = ?, tech_stack = ?,
              play_store_url = ?, app_store_url = ?, web_demo_url = ?,
              cover_url = ?, video_url = ?, gallery = ?, is_active = ?,
              updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `).bind(
            name, slug || slugify(name), tagline || '', category,
            JSON.stringify(pList), status || 'Yayında',
            shortDescription || '', fullDescription || '',
            JSON.stringify(fList), JSON.stringify(tList),
            links?.playStore || '', links?.appStore || '', links?.webDemo || '',
            coverUrl || '', videoUrl || '', JSON.stringify(gList),
            isActive ? 1 : 0,
            id
          ).run();

          return jsonResponse({ success: true, message: 'Uygulama başarıyla güncellendi.' });
        } catch (err) {
          return jsonResponse({ error: 'Güncelleme hatası: ' + err.message }, 500);
        }
      }

      // Apps: DELETE
      if (pathname.match(/^\/api\/admin\/apps\/[^\/]+$/) && method === 'DELETE') {
        const id = pathname.split('/')[4];
        try {
          await env.DB.prepare('DELETE FROM apps WHERE id = ?').bind(id).run();
          return jsonResponse({ success: true, message: 'Uygulama silindi.' });
        } catch (err) {
          return jsonResponse({ error: 'Silme hatası: ' + err.message }, 500);
        }
      }

      // Blogs: GET
      if (pathname === '/api/admin/blogs' && method === 'GET') {
        try {
          const { results } = await env.DB.prepare('SELECT * FROM blogs ORDER BY published_at DESC').all();
          return jsonResponse({ success: true, data: (results || []).map(formatBlogRow) });
        } catch (err) {
          return jsonResponse({ success: false, error: err.message }, 500);
        }
      }

      // Blogs: POST
      if (pathname === '/api/admin/blogs' && method === 'POST') {
        try {
          const body = await request.json();
          const { title, slug, category, author, readTime, tags, summary, content, coverGradient, featured } = body;
          if (!title || !category || !content) {
            return jsonResponse({ error: 'Başlık, kategori ve içerik zorunludur.' }, 400);
          }

          const id = 'blog-' + Date.now();
          const safeSlug = (slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')) || id;
          const tagList = Array.isArray(tags) ? tags : (typeof tags === 'string' ? tags.split(',').map(t => t.trim()).filter(Boolean) : []);
          const publishedDate = new Date().toISOString().slice(0, 10);

          await env.DB.prepare(`
            INSERT INTO blogs (id, slug, title, category, author, read_time, tags, summary, content, cover_gradient, is_featured, published_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).bind(id, safeSlug, title, category, author || 'KeskinDev', readTime || '5 dk okuma', JSON.stringify(tagList), summary || '', content, coverGradient || 'linear-gradient(135deg, #059669 0%, #10b981 100%)', featured ? 1 : 0, publishedDate).run();

          return jsonResponse({ success: true, message: 'Blog makalesi yayınlandı.', id }, 201);
        } catch (err) {
          return jsonResponse({ error: 'Blog eklenemedi: ' + err.message }, 500);
        }
      }

      // Blogs: PUT
      if (pathname.match(/^\/api\/admin\/blogs\/[^\/]+$/) && method === 'PUT') {
        const id = pathname.split('/')[4];
        try {
          const body = await request.json();
          const { title, slug, category, author, readTime, tags, summary, content, coverGradient, featured } = body;
          const tagList = Array.isArray(tags) ? tags : (typeof tags === 'string' ? tags.split(',').map(t => t.trim()).filter(Boolean) : []);

          await env.DB.prepare(`
            UPDATE blogs SET
              title = ?, slug = ?, category = ?, author = ?, read_time = ?,
              tags = ?, summary = ?, content = ?, cover_gradient = ?, is_featured = ?,
              updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `).bind(title, slug, category, author || 'KeskinDev', readTime || '5 dk okuma', JSON.stringify(tagList), summary || '', content, coverGradient || '', featured ? 1 : 0, id).run();

          return jsonResponse({ success: true, message: 'Blog makalesi güncellendi.' });
        } catch (err) {
          return jsonResponse({ error: 'Güncelleme hatası: ' + err.message }, 500);
        }
      }

      // Blogs: DELETE
      if (pathname.match(/^\/api\/admin\/blogs\/[^\/]+$/) && method === 'DELETE') {
        const id = pathname.split('/')[4];
        try {
          await env.DB.prepare('DELETE FROM blogs WHERE id = ?').bind(id).run();
          return jsonResponse({ success: true, message: 'Blog makalesi silindi.' });
        } catch (err) {
          return jsonResponse({ error: 'Silme hatası: ' + err.message }, 500);
        }
      }

      // Messages: GET
      if (pathname === '/api/admin/messages' && method === 'GET') {
        try {
          const { results } = await env.DB.prepare('SELECT * FROM messages ORDER BY created_at DESC').all();
          return jsonResponse({ success: true, data: results || [] });
        } catch (err) {
          return jsonResponse({ success: false, error: err.message }, 500);
        }
      }

      // Messages: Mark Read
      if (pathname.match(/^\/api\/admin\/messages\/[^\/]+\/read$/) && method === 'PATCH') {
        const id = pathname.split('/')[4];
        try {
          await env.DB.prepare("UPDATE messages SET status = 'read' WHERE id = ?").bind(id).run();
          return jsonResponse({ success: true });
        } catch (err) {
          return jsonResponse({ error: 'Hata: ' + err.message }, 500);
        }
      }

      // Messages: DELETE
      if (pathname.match(/^\/api\/admin\/messages\/[^\/]+$/) && method === 'DELETE') {
        const id = pathname.split('/')[4];
        try {
          await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(id).run();
          return jsonResponse({ success: true });
        } catch (err) {
          return jsonResponse({ error: 'Hata: ' + err.message }, 500);
        }
      }

      // Settings: GET
      if (pathname === '/api/admin/settings' && method === 'GET') {
        try {
          const { results } = await env.DB.prepare('SELECT key, value FROM settings').all();
          const map = {};
          (results || []).forEach(r => { map[r.key] = r.value; });

          let parsedServices = [];
          try {
            parsedServices = map.services_json ? JSON.parse(map.services_json) : [];
          } catch (_) {}

          return jsonResponse({
            success: true,
            data: {
              raw: map,
              companyName: map.company_name || 'KeskinDev',
              founder: map.founder || 'Mustafa Keskin',
              slogan: map.slogan || '',
              adminPasscode: map.admin_passcode || 'keskin2026',
              hero: {
                badge: map.hero_badge || 'Yazılım & Dijital Ürün Stüdyosu',
                title: map.hero_title || 'Geleceğe yön veren, güvenilir ve yüksek performanslı yazılımlar',
                titleHighlight: map.hero_title_highlight || 'yüksek performanslı',
                subtitle: map.hero_subtitle || 'Yenilikçi mobil uygulamalar, SaaS ve kurumsal yönetim yazılımları geliştiriyoruz.',
                btnPrimaryText: map.hero_btn_primary_text || 'Ürünleri İncele',
                btnPrimaryLink: map.hero_btn_primary_link || '#products',
                btnSecondaryText: map.hero_btn_secondary_text || 'Mühendislik Notları',
                btnSecondaryLink: map.hero_btn_secondary_link || '/blog'
              },
              services: parsedServices,
              branding: {
                logoUrl: map.branding_logo_url || '/assets/logo.svg',
                faviconUrl: map.branding_favicon_url || '/assets/favicon.svg',
                ogImage: map.branding_og_image || '/assets/logo.svg'
              },
              contact: {
                email: map.contact_email || 'iletisim@keskindev.com',
                phone: map.contact_phone || '+90 (555) 000 00 00',
                address: map.contact_address || 'Kayseri, Türkiye'
              },
              social: {
                github: map.social_github || '',
                playStore: map.social_playstore || '',
                twitter: map.social_twitter || '',
                linkedin: map.social_linkedin || ''
              },
              geo: {
                region: map.geo_region || 'TR-38',
                placename: map.geo_placename || 'Kayseri, Türkiye',
                latitude: parseFloat(map.geo_latitude) || 38.7205,
                longitude: parseFloat(map.geo_longitude) || 35.4826
              },
              seo: {
                title: map.seo_title || '',
                description: map.seo_description || '',
                metaKeywords: map.seo_keywords || ''
              },
              footer: {
                desc: map.footer_desc || 'Yenilikçi dijital ürünleri geliştiren kullanıcı odaklı modern teknoloji kuruluşu.',
                copyright: map.footer_copyright || '© 2026 KeskinDev. Tüm hakları saklıdır.'
              }
            }
          });
        } catch (err) {
          return jsonResponse({ success: false, error: err.message }, 500);
        }
      }

      // Settings: PUT
      if (pathname === '/api/admin/settings' && method === 'PUT') {
        try {
          const payload = await request.json();
          const statements = [];

          for (const [key, value] of Object.entries(payload)) {
            if (typeof value === 'object' && value !== null) {
              if (key === 'services_json' || key === 'tech_stack_json' || key === 'site_sections_json') {
                statements.push(env.DB.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").bind(key, typeof value === 'string' ? value : JSON.stringify(value)));
              } else {
                for (const [subKey, subVal] of Object.entries(value)) {
                  const compositeKey = `${key}_${subKey}`;
                  statements.push(env.DB.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").bind(compositeKey, String(subVal ?? '')));
                }
              }
            } else {
              statements.push(env.DB.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").bind(key, String(value ?? '')));
            }
          }

          if (statements.length > 0) {
            await env.DB.batch(statements);
          }

          return jsonResponse({ success: true, message: 'Ayarlar Cloudflare D1 veritabanında güncellendi.' });
        } catch (err) {
          return jsonResponse({ error: 'Ayarlar kaydedilemedi: ' + err.message }, 500);
        }
      }

      // Backup: GET
      if (pathname === '/api/admin/backup' && method === 'GET') {
        try {
          const apps = (await env.DB.prepare('SELECT * FROM apps').all()).results;
          const adKeys = (await env.DB.prepare('SELECT * FROM ad_keys').all()).results;
          const blogs = (await env.DB.prepare('SELECT * FROM blogs').all()).results;
          const messages = (await env.DB.prepare('SELECT * FROM messages').all()).results;
          const settings = (await env.DB.prepare('SELECT * FROM settings').all()).results;
          await ensureSchema(env);
          const games = (await env.DB.prepare('SELECT * FROM games').all()).results;
          const videos = (await env.DB.prepare('SELECT * FROM videos').all()).results;

          return jsonResponse({
            exportDate: new Date().toISOString(),
            engine: 'Cloudflare D1 (b4c9d5f7-c90e-4c2d-b1f0-577377bdaa56)',
            apps,
            adKeys,
            blogs,
            messages,
            settings,
            games,
            videos
          });
        } catch (err) {
          return jsonResponse({ error: 'Yedek alınamadı: ' + err.message }, 500);
        }
      }
    }

    // ==========================================
    // 4. STATIC ASSETS & SPA ROUTING
    // ==========================================
    if (env.ASSETS) {
      if (pathname === '/privacy' || pathname === '/gizlilik' || pathname === '/privacy-policy') {
        return env.ASSETS.fetch(new Request(new URL('/privacy.html', request.url), request));
      }

      let assetRes = await env.ASSETS.fetch(request);
      if (assetRes.status === 404 && !pathname.startsWith('/api/')) {
        assetRes = await env.ASSETS.fetch(new Request(new URL('/index.html', request.url), request));
      }

      // Edge HTML Rewriter for dynamic SEO, GEO & Branding injection on homepage
      if ((pathname === '/' || pathname === '/index.html') && assetRes.status === 200 && env.DB) {
        try {
          const { results } = await env.DB.prepare("SELECT key, value FROM settings WHERE key LIKE 'seo_%' OR key LIKE 'geo_%'").all();
          const sMap = {};
          (results || []).forEach(r => { sMap[r.key] = r.value; });

          const defaultTitle = 'KeskinDev | Oyun, Yazılım ve Dijital Ürün Stüdyosu';
          const defaultDesc = 'KeskinDev ve Seyir Games: web ve mobil oyunlar, yazılım, otomasyon sistemleri ve dijital içerik üretimi.';
          const defaultKeywords = 'seyir games, web oyunları, çocuk oyunları, tarayıcı oyunu, keskindev, mustafa keskin, youtube';
          const isLegacyTitle = (sMap.seo_title || '').includes('Modern Mobil');
          const dynamicTitle = (!isLegacyTitle && sMap.seo_title) ? sMap.seo_title : defaultTitle;
          const dynamicDesc = (!isLegacyTitle && sMap.seo_description) ? sMap.seo_description : defaultDesc;
          const dynamicKeywords = (!isLegacyTitle && sMap.seo_keywords) ? sMap.seo_keywords : defaultKeywords;
          const dynamicGeoRegion = sMap.geo_region || 'TR-38';
          const dynamicGeoPlace = sMap.geo_placename || 'Kayseri, Türkiye';
          const dynamicLat = sMap.geo_latitude || '38.7205';
          const dynamicLng = sMap.geo_longitude || '35.4826';
          const dynamicGeoPos = `${dynamicLat};${dynamicLng}`;
          const dynamicICBM = `${dynamicLat}, ${dynamicLng}`;

          return new HTMLRewriter()
            .on('title', { element(e) { e.setInnerContent(dynamicTitle); } })
            .on('meta[name="title"]', { element(e) { e.setAttribute('content', dynamicTitle); } })
            .on('meta[name="description"]', { element(e) { e.setAttribute('content', dynamicDesc); } })
            .on('meta[name="keywords"]', { element(e) { e.setAttribute('content', dynamicKeywords); } })
            .on('meta[property="og:title"]', { element(e) { e.setAttribute('content', dynamicTitle); } })
            .on('meta[property="og:description"]', { element(e) { e.setAttribute('content', dynamicDesc); } })
            .on('meta[property="twitter:title"]', { element(e) { e.setAttribute('content', dynamicTitle); } })
            .on('meta[property="twitter:description"]', { element(e) { e.setAttribute('content', dynamicDesc); } })
            .on('meta[name="geo.region"]', { element(e) { e.setAttribute('content', dynamicGeoRegion); } })
            .on('meta[name="geo.placename"]', { element(e) { e.setAttribute('content', dynamicGeoPlace); } })
            .on('meta[name="geo.position"]', { element(e) { e.setAttribute('content', dynamicGeoPos); } })
            .on('meta[name="ICBM"]', { element(e) { e.setAttribute('content', dynamicICBM); } })
            .transform(assetRes);
        } catch (_) {
          return assetRes;
        }
      }

      return assetRes;
    }

    return new Response('KeskinDev Cloudflare D1 Platform', { status: 200 });
  }
};
