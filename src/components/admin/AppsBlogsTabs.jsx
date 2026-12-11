import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { adminFetch } from '../../lib/api';
import { DangerBtn, Field, GhostBtn, Modal, PrimaryBtn, StatusDot, inputCls, textareaCls } from './AdminShared';

const EMPTY_APP = {
  name: '',
  slug: '',
  tagline: '',
  category: 'Mobil Uygulama',
  platforms: 'Android, iOS',
  status: 'Yayında',
  shortDescription: '',
  fullDescription: '',
  features: '',
  techStack: 'Flutter, Dart',
  playStore: '',
  appStore: '',
  webDemo: '',
  isActive: true
};

export function AppsTab({ apps, onReload, onToast }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_APP);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_APP);
    setModalOpen(true);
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
      playStore: a.links?.playStore || '',
      appStore: a.links?.appStore || '',
      webDemo: a.links?.webDemo || '',
      isActive: Boolean(a.isActive)
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        links: { playStore: form.playStore, appStore: form.appStore, webDemo: form.webDemo }
      };
      const path = editingId ? `/api/admin/apps/${editingId}` : '/api/admin/apps';
      await adminFetch(path, { method: editingId ? 'PUT' : 'POST', body: payload });
      setModalOpen(false);
      onToast(editingId ? 'Uygulama güncellendi' : 'Uygulama eklendi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (a) => {
    if (!window.confirm(`"${a.name}" uygulamasını silmek istediğine emin misin?`)) return;
    try {
      await adminFetch(`/api/admin/apps/${a.id}`, { method: 'DELETE' });
      onToast('Uygulama silindi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-medium text-dash-text">Uygulamalar</h2>
          <p className="text-[13px] text-dash-muted">Mobil uygulamalar ve yazılımlar</p>
        </div>
        <PrimaryBtn onClick={openNew}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Yeni uygulama</span>
        </PrimaryBtn>
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-dash-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-white/[0.08] text-dash-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Uygulama</th>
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
                  <div className="font-medium text-dash-text">{a.name}</div>
                  <div className="text-[12px] text-dash-muted">{a.tagline}</div>
                </td>
                <td className="px-4 py-3 text-dash-text-2">{a.category}</td>
                <td className="px-4 py-3 font-mono text-[12px] text-dash-text-2">{(a.platforms || []).join(', ')}</td>
                <td className="px-4 py-3">
                  <StatusDot active={Boolean(a.isActive)} label={a.isActive ? a.status : 'Gizli'} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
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

      <Modal open={modalOpen} title={editingId ? 'Uygulamayı düzenle' : 'Yeni uygulama'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Ad *">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Slug">
              <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Kategori *">
              <input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Durum">
              <input value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <Field label="Kısa açıklama">
            <textarea rows={2} value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className={textareaCls} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Platformlar (virgülle)">
              <input value={form.platforms} onChange={(e) => setForm({ ...form, platforms: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Teknolojiler (virgülle)">
              <input value={form.techStack} onChange={(e) => setForm({ ...form, techStack: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Google Play URL">
              <input value={form.playStore} onChange={(e) => setForm({ ...form, playStore: e.target.value })} className={inputCls} />
            </Field>
            <Field label="App Store URL">
              <input value={form.appStore} onChange={(e) => setForm({ ...form, appStore: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Web Demo URL">
              <input value={form.webDemo} onChange={(e) => setForm({ ...form, webDemo: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-dash-text-2">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 accent-sun"
            />
            <span>Sitede görünür</span>
          </label>
          <div className="flex justify-end gap-2 border-t border-white/[0.08] pt-4">
            <GhostBtn type="button" onClick={() => setModalOpen(false)}>Vazgeç</GhostBtn>
            <PrimaryBtn type="submit" disabled={saving}>{saving ? 'Kaydediliyor' : 'Kaydet'}</PrimaryBtn>
          </div>
        </form>
      </Modal>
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
