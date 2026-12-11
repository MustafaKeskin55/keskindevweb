import React, { useState } from 'react';
import { ArrowLeft, ExternalLink, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { adminFetch, ytId } from '../../lib/api';
import { DangerBtn, Field, GhostBtn, Modal, PrimaryBtn, StatusDot, inputCls, textareaCls } from './AdminShared';
import { CoverUploader, GalleryUploader } from './ImageUploader';

const SWATCHES = ['#7cc4ff', '#ffc53d', '#ff8a65', '#8bd17c', '#c9a7ff', '#ffd6e0'];

const EMPTY_GAME = {
  title: '',
  slug: '',
  studio: 'Seyir Games',
  genre: 'Web Strateji',
  age_range: '7+',
  status: 'Yayında',
  short_description: '',
  description: '',
  features: '',
  gallery: [],
  cover_url: '',
  cover_color: '#ffc53d',
  play_url: '',
  store_url: '',
  video_url: '',
  sort_order: 0,
  is_featured: 0,
  is_active: 1
};

export function GamesTab({ games, onReload, onToast }) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_GAME);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_GAME);
    setEditorOpen(true);
  };

  const openEdit = (g) => {
    setEditingId(g.id);
    setForm({
      title: g.title || '',
      slug: g.slug || '',
      studio: g.studio || 'Seyir Games',
      genre: g.genre || '',
      age_range: g.age_range || '',
      status: g.status || 'Yayında',
      short_description: g.short_description || '',
      description: g.description || '',
      features: Array.isArray(g.features) ? g.features.join('\n') : '',
      gallery: Array.isArray(g.gallery) ? g.gallery : [],
      cover_url: g.cover_url || '',
      cover_color: g.cover_color || '#ffc53d',
      play_url: g.play_url || '',
      store_url: g.store_url || '',
      video_url: g.video_url || '',
      sort_order: g.sort_order || 0,
      is_featured: g.is_featured ? 1 : 0,
      is_active: g.is_active ? 1 : 0
    });
    setEditorOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        features: form.features.split('\n').map((s) => s.trim()).filter(Boolean)
      };
      const path = editingId ? `/api/admin/games/${editingId}` : '/api/admin/games';
      await adminFetch(path, { method: editingId ? 'PUT' : 'POST', body: payload });
      setEditorOpen(false);
      onToast(editingId ? 'Oyun güncellendi' : 'Yeni oyun eklendi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (g) => {
    if (!window.confirm(`"${g.title}" oyununu silmek istediğine emin misin?`)) return;
    try {
      await adminFetch(`/api/admin/games/${g.id}`, { method: 'DELETE' });
      onToast('Oyun silindi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    }
  };

  if (editorOpen) {
    return (
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <GhostBtn type="button" onClick={() => setEditorOpen(false)}>
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              <span>Listeye dön</span>
            </GhostBtn>
            <div>
              <h2 className="text-[20px] font-medium text-dash-text">
                {editingId ? 'Oyunu düzenle' : 'Yeni oyun oluştur'}
              </h2>
              <p className="text-[12px] text-dash-muted">Tanıtım sayfası: /oyun/{form.slug || 'otomatik'}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <GhostBtn type="button" onClick={() => setEditorOpen(false)}>Vazgeç</GhostBtn>
            <PrimaryBtn type="submit" disabled={saving}>{saving ? 'Kaydediliyor' : 'Kaydet ve yayınla'}</PrimaryBtn>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Left column */}
          <div className="space-y-6">
            <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
              <h3 className="text-[15px] font-medium text-dash-text">Temel bilgiler</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Oyun adı *">
                  <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
                </Field>
                <Field label="URL Slug (boş bırakırsan otomatik)">
                  <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="ada-medeniyeti" className={`${inputCls} font-mono`} />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-4">
                <Field label="Stüdyo">
                  <input value={form.studio} onChange={(e) => setForm({ ...form, studio: e.target.value })} className={inputCls} />
                </Field>
                <Field label="Tür">
                  <input value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} placeholder="Web Strateji" className={inputCls} />
                </Field>
                <Field label="Yaş aralığı">
                  <input value={form.age_range} onChange={(e) => setForm({ ...form, age_range: e.target.value })} placeholder="7+" className={inputCls} />
                </Field>
                <Field label="Durum">
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls}>
                    <option value="Yayında">Yayında</option>
                    <option value="Yakında">Yakında</option>
                    <option value="Geliştiriliyor">Geliştiriliyor</option>
                    <option value="Beta">Beta</option>
                  </select>
                </Field>
              </div>
            </section>

            <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
              <h3 className="text-[15px] font-medium text-dash-text">Tanıtım içeriği</h3>
              <Field label="Kısa özet (kartlarda görünür)">
                <textarea rows={2} value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} className={textareaCls} />
              </Field>
              <Field label="Detaylı tanıtım yazısı (tanıtım sayfasında görünür)">
                <textarea rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Oyun hakkında detaylı bilgi, oynanış ve hikaye..." className={textareaCls} />
              </Field>
              <Field label="Öne çıkan özellikler (her satıra bir madde)">
                <textarea rows={4} value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} placeholder={'Kurulum gerektirmeden tarayıcıda oynanır\nMobil ve masaüstü uyumlu'} className={textareaCls} />
              </Field>
            </section>

            <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
              <h3 className="text-[15px] font-medium text-dash-text">Bağlantılar</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Oyna bağlantısı (Web URL)">
                  <input value={form.play_url} onChange={(e) => setForm({ ...form, play_url: e.target.value })} placeholder="https://..." className={inputCls} />
                </Field>
                <Field label="Mağaza bağlantısı (Play / App Store)">
                  <input value={form.store_url} onChange={(e) => setForm({ ...form, store_url: e.target.value })} placeholder="https://..." className={inputCls} />
                </Field>
              </div>
              <Field label="Tanıtım videosu (YouTube URL)">
                <input value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} placeholder="https://www.youtube.com/watch?v=..." className={inputCls} />
              </Field>
            </section>
          </div>

          {/* Right column: Media & Publish */}
          <div className="space-y-6">
            <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
              <h3 className="text-[15px] font-medium text-dash-text">Kapak görseli</h3>
              <CoverUploader
                value={form.cover_url}
                onChange={(url) => setForm({ ...form, cover_url: url })}
                onError={(msg) => onToast(msg, 'err')}
              />
              <Field label="Kapak arka plan rengi (görsel yoksa)">
                <div className="flex items-center gap-2 pt-1">
                  {SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setForm({ ...form, cover_color: c })}
                      className={`h-7 w-7 cursor-pointer rounded-md border ${
                        form.cover_color === c ? 'border-white ring-2 ring-sun' : 'border-white/15'
                      }`}
                      style={{ backgroundColor: c }}
                      aria-label={c}
                    />
                  ))}
                  <input
                    type="color"
                    value={form.cover_color}
                    onChange={(e) => setForm({ ...form, cover_color: e.target.value })}
                    className="h-7 w-9 cursor-pointer rounded border border-white/15 bg-transparent"
                  />
                </div>
              </Field>
            </section>

            <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
              <h3 className="text-[15px] font-medium text-dash-text">Ekran görüntüleri galerisi</h3>
              <GalleryUploader
                value={form.gallery}
                onChange={(gallery) => setForm({ ...form, gallery })}
                onError={(msg) => onToast(msg, 'err')}
              />
            </section>

            <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
              <h3 className="text-[15px] font-medium text-dash-text">Yayın ayarları</h3>
              <Field label="Sıra numarası">
                <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} className={inputCls} />
              </Field>
              <div className="space-y-2.5 pt-1 text-[13px] text-dash-text-2">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(form.is_featured)}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked ? 1 : 0 })}
                    className="h-4 w-4 accent-sun"
                  />
                  <span>Öne çıkan oyun (ana sayfada geniş kart)</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(form.is_active)}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked ? 1 : 0 })}
                    className="h-4 w-4 accent-sun"
                  />
                  <span>Sitede yayında</span>
                </label>
              </div>
            </section>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-medium text-dash-text">Oyunlar</h2>
          <p className="text-[13px] text-dash-muted">Seyir Games web ve mobil oyun kataloğu</p>
        </div>
        <PrimaryBtn onClick={openNew}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Yeni oyun</span>
        </PrimaryBtn>
      </div>

      {games.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 bg-dash-card p-10 text-center">
          <p className="text-[14px] text-dash-text-2">Henüz oyun eklenmemiş.</p>
          <PrimaryBtn onClick={openNew} className="mt-4">İlk oyunu ekle</PrimaryBtn>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-dash-card">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-white/[0.08] text-dash-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Oyun</th>
                <th className="px-4 py-3 font-medium">Tür / Yaş</th>
                <th className="px-4 py-3 font-medium">Durum</th>
                <th className="px-4 py-3 font-medium">Yayın</th>
                <th className="px-4 py-3 text-right font-medium">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {games.map((g) => (
                <tr key={g.id} className="hover:bg-dash-raised/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {g.cover_url ? (
                        <img src={g.cover_url} alt="" className="h-10 w-14 shrink-0 rounded-lg border border-white/10 object-cover" />
                      ) : (
                        <span
                          className="grid h-10 w-14 shrink-0 place-items-center rounded-lg border border-white/10 text-[15px] font-semibold text-ink"
                          style={{ backgroundColor: g.cover_color || '#ffc53d' }}
                        >
                          {(g.title || '?').charAt(0)}
                        </span>
                      )}
                      <div>
                        <div className="flex items-center gap-1.5 font-medium text-dash-text">
                          <span>{g.title}</span>
                          {g.is_featured ? <Star className="h-3.5 w-3.5 fill-sun text-sun" strokeWidth={1.75} /> : null}
                        </div>
                        <div className="font-mono text-[11px] text-dash-muted">/oyun/{g.slug || g.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-[12px] text-dash-text-2">
                    {[g.genre, g.age_range].filter(Boolean).join(' · ') || '-'}
                  </td>
                  <td className="px-4 py-3 text-dash-text-2">{g.status || '-'}</td>
                  <td className="px-4 py-3">
                    <StatusDot active={Boolean(g.is_active)} label={g.is_active ? 'Aktif' : 'Gizli'} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <a
                        href={`/oyun/${encodeURIComponent(g.slug || g.id)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dash-text-2 hover:bg-dash-raised"
                        title="Tanıtım sayfasını aç"
                      >
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </a>
                      <GhostBtn className="h-8 px-2.5 text-[12px]" onClick={() => openEdit(g)}>
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Düzenle</span>
                      </GhostBtn>
                      <DangerBtn onClick={() => handleDelete(g)}>
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </DangerBtn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const EMPTY_VIDEO = {
  title: '',
  platform: 'YouTube',
  url: '',
  thumbnail_url: '',
  description: '',
  published_at: new Date().toISOString().slice(0, 10),
  sort_order: 0,
  is_featured: 0,
  is_active: 1
};

export function VideosTab({ videos, onReload, onToast }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_VIDEO);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_VIDEO, published_at: new Date().toISOString().slice(0, 10) });
    setModalOpen(true);
  };

  const openEdit = (v) => {
    setEditingId(v.id);
    setForm({
      title: v.title || '',
      platform: v.platform || 'YouTube',
      url: v.url || '',
      thumbnail_url: v.thumbnail_url || '',
      description: v.description || '',
      published_at: v.published_at || '',
      sort_order: v.sort_order || 0,
      is_featured: v.is_featured ? 1 : 0,
      is_active: v.is_active ? 1 : 0
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const path = editingId ? `/api/admin/videos/${editingId}` : '/api/admin/videos';
      await adminFetch(path, { method: editingId ? 'PUT' : 'POST', body: form });
      setModalOpen(false);
      onToast(editingId ? 'Video güncellendi' : 'Yeni video eklendi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (v) => {
    if (!window.confirm(`"${v.title}" videosunu silmek istediğine emin misin?`)) return;
    try {
      await adminFetch(`/api/admin/videos/${v.id}`, { method: 'DELETE' });
      onToast('Video silindi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    }
  };

  const previewId = ytId(form.url);
  const previewThumb = form.thumbnail_url || (previewId ? `https://i.ytimg.com/vi/${previewId}/hqdefault.jpg` : '');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-medium text-dash-text">Videolar</h2>
          <p className="text-[13px] text-dash-muted">YouTube kanalından videolar otomatik çekilir; buradan öne çıkarabilir veya Shorts/TikTok ekleyebilirsin</p>
        </div>
        <PrimaryBtn onClick={openNew}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Yeni video</span>
        </PrimaryBtn>
      </div>

      {videos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 bg-dash-card p-10 text-center">
          <p className="text-[14px] text-dash-text-2">Manuel sabitlenmiş video yok (YouTube RSS otomatik aktif).</p>
          <PrimaryBtn onClick={openNew} className="mt-4">Manuel video ekle</PrimaryBtn>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {videos.map((v) => {
            const id = ytId(v.url);
            const thumb = v.thumbnail_url || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '');
            return (
              <div key={v.id} className="flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-dash-card">
                <div className="relative aspect-video bg-dash-raised">
                  {thumb && <img src={thumb} alt={v.title} className="h-full w-full object-cover" />}
                  {v.is_featured ? (
                    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded bg-dash-deep/90 px-2 py-0.5 font-mono text-[11px] text-sun">
                      <Star className="h-3 w-3 fill-sun" strokeWidth={1.75} />
                      Öne çıkan
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <div className="flex items-center justify-between font-mono text-[11px] text-dash-muted">
                    <span>{v.platform}</span>
                    <span>{v.published_at || '-'}</span>
                  </div>
                  <h3 className="text-[15px] font-medium text-dash-text">{v.title}</h3>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <StatusDot active={Boolean(v.is_active)} label={v.is_active ? 'Aktif' : 'Gizli'} />
                    <div className="flex gap-1.5">
                      <a
                        href={v.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dash-text-2 hover:bg-dash-raised"
                        aria-label="Videoyu aç"
                      >
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </a>
                      <GhostBtn className="h-8 px-2.5 text-[12px]" onClick={() => openEdit(v)}>
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </GhostBtn>
                      <DangerBtn onClick={() => handleDelete(v)}>
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </DangerBtn>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} title={editingId ? 'Videoyu düzenle' : 'Yeni video ekle'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="grid gap-4">
          <Field label="Video başlığı *">
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Platform">
              <select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} className={inputCls}>
                <option value="YouTube">YouTube</option>
                <option value="YouTube Shorts">YouTube Shorts</option>
                <option value="Instagram Reels">Instagram Reels</option>
                <option value="TikTok">TikTok</option>
              </select>
            </Field>
            <Field label="Yayın tarihi">
              <input type="date" value={form.published_at} onChange={(e) => setForm({ ...form, published_at: e.target.value })} className={inputCls} />
            </Field>
          </div>

          <Field label="Video URL *" hint="YouTube bağlantısı girersen kapak resmi otomatik çekilir">
            <input required value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://www.youtube.com/watch?v=..." className={inputCls} />
          </Field>

          {previewThumb && (
            <div className="overflow-hidden rounded-lg border border-white/10 bg-dash-raised">
              <img src={previewThumb} alt="Önizleme" className="aspect-video max-h-44 w-full object-cover" />
            </div>
          )}

          <Field label="Özel kapak görseli (isteğe bağlı)">
            <CoverUploader
              value={form.thumbnail_url}
              onChange={(url) => setForm({ ...form, thumbnail_url: url })}
              onError={(msg) => onToast(msg, 'err')}
            />
          </Field>

          <Field label="Kısa not">
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={textareaCls} />
          </Field>

          <div className="flex flex-wrap gap-6 pt-1 text-[13px] text-dash-text-2">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(form.is_featured)}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked ? 1 : 0 })}
                className="h-4 w-4 accent-sun"
              />
              <span>Öne çıkan video (sayfada gömülü oynatıcı)</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(form.is_active)}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked ? 1 : 0 })}
                className="h-4 w-4 accent-sun"
              />
              <span>Sitede görünür</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 border-t border-white/[0.08] pt-4">
            <GhostBtn type="button" onClick={() => setModalOpen(false)}>Vazgeç</GhostBtn>
            <PrimaryBtn type="submit" disabled={saving}>{saving ? 'Kaydediliyor' : 'Kaydet'}</PrimaryBtn>
          </div>
        </form>
      </Modal>
    </div>
  );
}
