export const TOKEN_KEY = 'kd_admin_token';

export const DEFAULT_YOUTUBE = 'https://www.youtube.com/channel/UCTYThv6r5xXn78DlCOGKjIg';

export function safeUrl(u) {
  const s = String(u || '').trim();
  return /^(https?:\/\/|\/|#|mailto:)/i.test(s) ? s : '';
}

export function ytId(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
  return m ? m[1] : '';
}

export async function publicGet(path) {
  try {
    const res = await fetch(path);
    const json = await res.json();
    return json && json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function publicPost(path, body) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || 'İşlem başarısız');
  return json;
}

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAdminToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function adminFetch(path, opts = {}) {
  const token = getAdminToken();
  const headers = { ...(opts.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (opts.body && typeof opts.body !== 'string') {
    headers['Content-Type'] = 'application/json';
    opts = { ...opts, body: JSON.stringify(opts.body) };
  }
  const res = await fetch(path, { ...opts, headers });
  if (res.status === 401) {
    setAdminToken('');
    throw new Error('UNAUTHORIZED');
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || 'İstek başarısız');
  return json;
}
