import React, { useState } from 'react';
import { ArrowLeft, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { adminFetch } from '../../lib/api';
import { DangerBtn, Field, GhostBtn, Modal, PrimaryBtn, StatusDot, inputCls, textareaCls } from './AdminShared';
import { CoverUploader, GalleryUploader } from './ImageUploader';

const EMPTY_APP = {
  name: '',
  slug: '',
  tagline: '',
  category: 'Mobil & Web',
  platforms: 'Android, Web',
  status: 'Yayında',
  shortDescription: '',
  fullDescription: '',
  features: '',
  techStack: 'React, Cloudflare Workers',
  coverUrl: '',
  videoUrl: '',
  gallery: [],
  playStore: '',
  appStore: '',
  webDemo: '',
  isActive: true
};

export function AppsTab({ apps, onReload, onToast }) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_APP);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_APP);
    setEditorOpen(true);
  };

  const openEdit = (a) => {
    setEditingId(a.id);
    setForm({
      name: a.name || '',
      slug: a.slug || '',
      tagline: a.tagline || '',
      category: a.category || '',
      platforms: (a.platforms || []).join(', '),
      status: a.status || 'Yayında',
      shortDescription: a.shortDescription || '',
      fullDescription: a.fullDescription || '',
      features: (a.features || []).join('\n'),
      techStack: (a.techStack || []).join(', '),
      coverUrl: a.coverUrl || '',
      videoUrl: a.videoUrl || '',
      gallery: Array.isArray(a.gallery) ? a.gallery : [],
      playStore: a.links?.playStore || '',
      appStore: a.links?.appStore || '',
      webDemo: a.links?.webDemo || '',
      isActive: Boolean(a.isActive)
    });
    setEditorOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        features: form.features.split('\n').map((s) => s.trim()).filter(Boolean),
        links: { playStore: form.playStore, appStore: form.appStore, webDemo: form.webDemo }
      };
      const path = editingId ? `/api/admin/apps/${editingId}` : '/api/admin/apps';
      await adminFetch(path, { method: editingId ? 'PUT' : 'POST', body: payload });
      setEditorOpen(false);
      onToast(editingId ? 'Proje güncellendi' : 'Yeni proje eklendi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (a) => {
    if (!window.confirm(`"${a.name}" projesini silmek istediğine emin misin?`)) return;
    try {
      await adminFetch(`/api/admin/apps/${a.id}`, { method: 'DELETE' });
      onToast('Proje silindi');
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
                {editingId ? 'Projeyi düzenle' : 'Yeni proje / uygulama ekle'}
              </h2>
              <p className="text-[12px] text-dash-muted">Tanıtım sayfası: /proje/{form.slug || 'otomatik'}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <GhostBtn type="button" onClick={() => setEditorOpen(false)}>Vazgeç</GhostBtn>
            <PrimaryBtn type="submit" disabled={saving}>{saving ? 'Kaydediliyor' : 'Kaydet ve yayınla'}</PrimaryBtn>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
              <h3 className="text-[15px] font-medium text-dash-text">Temel bilgiler</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Proje / Uygulama adı *">
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
                </Field>
                <Field label="URL Slug">
                  <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="mumin-pusulasi" className={`${inputCls} font-mono`} />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Kategori *">
                  <input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Mobil & Web, SaaS" className={inputCls} />
                </Field>
                <Field label="Durum">
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls}>
                    <option value="Yayında">Yayında</option>
                    <option value="Geliştiriliyor">Geliştiriliyor</option>
                    <option value="Beta">Beta</option>
                    <option value="Yakında">Yakında</option>
                  </select>
                </Field>
                <Field label="Platformlar (virgülle)">
                  <input value={form.platforms} onChange={(e) => setForm({ ...form, platforms: e.target.value })} placeholder="Android, iOS, Web" className={inputCls} />
                </Field>
              </div>
            </section>

            <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
              <h3 className="text-[15px] font-medium text-dash-text">Tanıtım içeriği</h3>
              <Field label="Kısa özet (kartlarda görünür)">
                <textarea rows={2} value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className={textareaCls} />
              </Field>
              <Field label="Detaylı tanıtım yazısı (tanıtım sayfasında görünür)">
                <textarea rows={5} value={form.fullDescription} onChange={(e) => setForm({ ...form, fullDescription: e.target.value })} placeholder="Projenin amacı, mimarisi ve kullanıcıya sağladığı faydalar..." className={textareaCls} />
              </Field>
              <Field label="Öne çıkan özellikler (her satıra bir madde)">
                <textarea rows={4} value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} placeholder={'Bulut senkronizasyon\nHızlı mobil ve web arayüzü'} className={textareaCls} />
              </Field>
              <Field label="Kullanılan teknolojiler (virgülle)">
                <input value={form.techStack} onChange={(e) => setForm({ ...form, techStack: e.target.value })} placeholder="React, Flutter, Cloudflare Workers, D1" className={inputCls} />
              </Field>
            </section>

            <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
              <h3 className="text-[15px] font-medium text-dash-text">Bağlantılar</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Web sitesi / Demo URL">
                  <input value={form.webDemo} onChange={(e) => setForm({ ...form, webDemo: e.target.value })} placeholder="https://..." className={inputCls} />
                </Field>
                <Field label="Google Play URL">
                  <input value={form.playStore} onChange={(e) => setForm({ ...form, playStore: e.target.value })} placeholder="https://play.google.com/..." className={inputCls} />
                </Field>
                <Field label="App Store URL">
                  <input value={form.appStore} onChange={(e) => setForm({ ...form, appStore: e.target.value })} placeholder="https://apps.apple.com/..." className={inputCls} />
                </Field>
                <Field label="Tanıtım videosu (YouTube URL)">
                  <input value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} placeholder="https://www.youtube.com/watch?v=..." className={inputCls} />
                </Field>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
              <h3 className="text-[15px] font-medium text-dash-text">Kapak görseli</h3>
              <CoverUploader
                value={form.coverUrl}
                onChange={(url) => setForm({ ...form, coverUrl: url })}
                onError={(msg) => onToast(msg, 'err')}
              />
            </section>

            <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
              <h3 className="text-[15px] font-medium text-dash-text">Ekran görüntüleri galerisi</h3>
              <GalleryUploader
                value={form.gallery}
                onChange={(gallery) => setForm({ ...form, gallery })}
                onError={(msg) => onToast(msg, 'err')}
              />
            </section>

            <section className="space-y-3 rounded-xl border border-white/[0.08] bg-dash-card p-6">
              <h3 className="text-[15px] font-medium text-dash-text">Yayın durumu</h3>
              <label className="flex cursor-pointer items-center gap-2 text-[13px] text-dash-text-2">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="h-4 w-4 accent-sun"
                />
                <span>Sitede yayında</span>
              </label>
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
          <h2 className="text-[22px] font-medium text-dash-text">Uygulamalar ve Web Projeleri</h2>
          <p className="text-[13px] text-dash-muted">Mobil uygulamalar, SaaS, web siteleri ve otomasyon yazılımları</p>
        </div>
        <PrimaryBtn onClick={openNew}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Yeni proje</span>
        </PrimaryBtn>
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-dash-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-white/[0.08] text-dash-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Proje</th>
              <th className="px-4 py-3 font-medium">Kategori</th>
              <th className="px-4 py-3 font-medium">Platformlar</th>
              <th className="px-4 py-3 font-medium">Durum</th>
              <th className="px-4 py-3 text-right font-medium">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {apps.map((a) => (
              <tr key={a.id} className="hover:bg-dash-raised/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {a.coverUrl ? (
                      <img src={a.coverUrl} alt="" className="h-10 w-14 shrink-0 rounded-lg border border-white/10 object-cover" />
                    ) : (
                      <span className="grid h-10 w-14 shrink-0 place-items-center rounded-lg border border-white/10 bg-dash-raised font-medium text-dash-text">
                        {(a.name || '?').charAt(0)}
                      </span>
                    )}
                    <div>
                      <div className="font-medium text-dash-text">{a.name}</div>
                      <div className="font-mono text-[11px] text-dash-muted">/proje/{a.slug || a.id}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-dash-text-2">{a.category}</td>
                <td className="px-4 py-3 font-mono text-[12px] text-dash-text-2">{(a.platforms || []).join(', ')}</td>
                <td className="px-4 py-3">
                  <StatusDot active={Boolean(a.isActive)} label={a.isActive ? a.status : 'Gizli'} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <a
                      href={`/proje/${encodeURIComponent(a.slug || a.id)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dash-text-2 hover:bg-dash-raised"
                      title="Tanıtım sayfasını aç"
                    >
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </a>
                    <GhostBtn className="h-8 px-2.5 text-[12px]" onClick={() => openEdit(a)}>
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Düzenle</span>
                    </GhostBtn>
                    <DangerBtn onClick={() => handleDelete(a)}>
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </DangerBtn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const EMPTY_BLOG = {
  title: '',
  slug: '',
  category: 'Oyun Geliştirme',
  author: 'Mustafa Keskin',
  readTime: '4 dk okuma',
  tags: '',
  summary: '',
  content: '',
  featured: false
};

export function BlogsTab({ blogs, onReload, onToast }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_BLOG);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_BLOG);
    setPreview(false);
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditingId(b.id);
    setForm({
      title: b.title || '',
      slug: b.slug || '',
      category: b.category || '',
      author: b.author || 'Mustafa Keskin',
      readTime: b.readTime || '4 dk okuma',
      tags: (b.tags || []).join(', '),
      summary: b.summary || '',
      content: b.content || '',
      featured: Boolean(b.featured)
    });
    setPreview(false);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const path = editingId ? `/api/admin/blogs/${editingId}` : '/api/admin/blogs';
      await adminFetch(path, { method: editingId ? 'PUT' : 'POST', body: form });
      setModalOpen(false);
      onToast(editingId ? 'Yazı güncellendi' : 'Yazı yayınlandı');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (b) => {
    if (!window.confirm(`"${b.title}" yazısını silmek istediğine emin misin?`)) return;
    try {
      await adminFetch(`/api/admin/blogs/${b.id}`, { method: 'DELETE' });
      onToast('Yazı silindi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-medium text-dash-text">Blog yazıları</h2>
          <p className="text-[13px] text-dash-muted">Geliştirme notları ve teknik rehberler</p>
        </div>
        <PrimaryBtn onClick={openNew}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Yeni yazı</span>
        </PrimaryBtn>
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-dash-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-white/[0.08] text-dash-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Başlık</th>
              <th className="px-4 py-3 font-medium">Kategori</th>
              <th className="px-4 py-3 font-medium">Tarih</th>
              <th className="px-4 py-3 text-right font-medium">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {blogs.map((b) => (
              <tr key={b.id} className="hover:bg-dash-raised/50">
                <td className="px-4 py-3">
                  <div className="font-medium text-dash-text">{b.title}</div>
                  <div className="font-mono text-[11px] text-dash-muted">/{b.slug}</div>
                </td>
                <td className="px-4 py-3 text-dash-text-2">{b.category}</td>
                <td className="px-4 py-3 font-mono text-[12px] text-dash-muted">{b.date}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <GhostBtn className="h-8 px-2.5 text-[12px]" onClick={() => openEdit(b)}>
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Düzenle</span>
                    </GhostBtn>
                    <DangerBtn onClick={() => handleDelete(b)}>
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </DangerBtn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} title={editingId ? 'Yazıyı düzenle' : 'Yeni blog yazısı'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Başlık *">
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Kategori *">
              <input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Slug">
              <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Okuma süresi">
              <input value={form.readTime} onChange={(e) => setForm({ ...form, readTime: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Etiketler (virgülle)">
              <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <Field label="Özet">
            <textarea rows={2} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className={textareaCls} />
          </Field>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[13px] text-dash-text-2">İçerik (Markdown) *</span>
              <button
                type="button"
                onClick={() => setPreview((v) => !v)}
                className="cursor-pointer font-mono text-[12px] text-sun hover:underline"
              >
                {preview ? 'Düzenlemeye dön' : 'Önizle'}
              </button>
            </div>
            {preview ? (
              <div className="min-h-[160px] whitespace-pre-wrap rounded-lg border border-white/10 bg-dash-deep p-4 text-[14px] leading-relaxed text-dash-text-2">
                {form.content || 'İçerik boş'}
              </div>
            ) : (
              <textarea
                required
                rows={7}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className={textareaCls}
              />
            )}
          </div>
          <div className="flex justify-end gap-2 border-t border-white/[0.08] pt-4">
            <GhostBtn type="button" onClick={() => setModalOpen(false)}>Vazgeç</GhostBtn>
            <PrimaryBtn type="submit" disabled={saving}>{saving ? 'Kaydediliyor' : 'Yayınla'}</PrimaryBtn>
          </div>
        </form>
      </Modal>
    </div>
  );
}
