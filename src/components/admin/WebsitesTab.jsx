import React, { useState } from 'react';
import { ArrowLeft, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { adminFetch } from '../../lib/api';
import { DangerBtn, Field, GhostBtn, PrimaryBtn, StatusDot, inputCls, textareaCls } from './AdminShared';

const EMPTY_SITE = {
  name: '',
  display_domain: '',
  url: '',
  category: 'Web Platformu',
  module: '',
  status: 'Canlı Sistem',
  description: '',
  no_iframe: 0,
  sort_order: 0,
  is_active: 1
};

export function WebsitesTab({ websites, onReload, onToast }) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SITE);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_SITE, sort_order: websites.length + 1 });
    setEditorOpen(true);
  };

  const openEdit = (s) => {
    setEditingId(s.id);
    setForm({
      name: s.name || '',
      display_domain: s.display_domain || '',
      url: s.url || '',
      category: s.category || 'Web Platformu',
      module: s.module || '',
      status: s.status || 'Canlı Sistem',
      description: s.description || '',
      no_iframe: s.no_iframe ? 1 : 0,
      sort_order: s.sort_order || 0,
      is_active: s.is_active ? 1 : 0
    });
    setEditorOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        display_domain: form.display_domain || form.url.replace(/^https?:\/\//i, '').replace(/\/.*$/, '')
      };
      const path = editingId ? `/api/admin/websites/${editingId}` : '/api/admin/websites';
      await adminFetch(path, { method: editingId ? 'PUT' : 'POST', body: payload });
      setEditorOpen(false);
      onToast(editingId ? 'Web sitesi güncellendi' : 'Yeni web sitesi eklendi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s) => {
    if (!window.confirm(`"${s.name}" sitesini silmek istediğine emin misin?`)) return;
    try {
      await adminFetch(`/api/admin/websites/${s.id}`, { method: 'DELETE' });
      onToast('Web sitesi silindi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    }
  };

  if (editorOpen) {
    return (
      <form onSubmit={handleSave} className="max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <GhostBtn type="button" onClick={() => setEditorOpen(false)}>
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              <span>Listeye dön</span>
            </GhostBtn>
            <h2 className="text-[20px] font-medium text-dash-text">
              {editingId ? 'Web sitesini düzenle' : 'Yeni web sitesi ekle'}
            </h2>
          </div>
          <div className="flex gap-2">
            <GhostBtn type="button" onClick={() => setEditorOpen(false)}>Vazgeç</GhostBtn>
            <PrimaryBtn type="submit" disabled={saving}>{saving ? 'Kaydediliyor' : 'Kaydet'}</PrimaryBtn>
          </div>
        </div>

        <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Site adı *">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Örn: Site Yönetimi" className={inputCls} />
            </Field>
            <Field label="Canlı URL *">
              <input required value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." className={inputCls} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Görünür alan adı / etiket">
              <input value={form.display_domain} onChange={(e) => setForm({ ...form, display_domain: e.target.value })} placeholder="siteyonetim.keskindev.com" className={`${inputCls} font-mono`} />
            </Field>
            <Field label="Kategori">
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="SaaS & Otomasyon" className={inputCls} />
            </Field>
            <Field label="Öne çıkan modül">
              <input value={form.module} onChange={(e) => setForm({ ...form, module: e.target.value })} placeholder="Aidat, Kasa & Duyuru" className={inputCls} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Durum">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls}>
                <option value="Canlı Sistem">Canlı Sistem</option>
                <option value="Demo / Portal">Demo / Portal</option>
                <option value="Beta">Beta</option>
                <option value="Yakında">Yakında</option>
              </select>
            </Field>
            <Field label="Sıra numarası">
              <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} className={inputCls} />
            </Field>
          </div>

          <Field label="Kısa açıklama">
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={textareaCls} />
          </Field>

          <div className="flex flex-wrap gap-6 pt-1 text-[13px] text-dash-text-2">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(form.is_active)}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked ? 1 : 0 })}
                className="h-4 w-4 accent-sun"
              />
              <span>Sitede görünür</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(form.no_iframe)}
                onChange={(e) => setForm({ ...form, no_iframe: e.target.checked ? 1 : 0 })}
                className="h-4 w-4 accent-sun"
              />
              <span>iframe engelli (özel kart göster)</span>
            </label>
          </div>
        </section>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-medium text-dash-text">Web siteleri</h2>
          <p className="text-[13px] text-dash-muted">Ana sayfada canlı önizlemeli olarak listelenen web platformları</p>
        </div>
        <PrimaryBtn onClick={openNew}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Yeni web sitesi</span>
        </PrimaryBtn>
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-dash-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-white/[0.08] text-dash-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Site</th>
              <th className="px-4 py-3 font-medium">Kategori / Modül</th>
              <th className="px-4 py-3 font-medium">Durum</th>
              <th className="px-4 py-3 text-right font-medium">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {websites.map((s) => (
              <tr key={s.id} className="hover:bg-dash-raised/50">
                <td className="px-4 py-3">
                  <div className="font-medium text-dash-text">{s.name}</div>
                  <div className="font-mono text-[11px] text-dash-muted">{s.display_domain || s.url}</div>
                </td>
                <td className="px-4 py-3 text-dash-text-2">
                  {[s.category, s.module].filter(Boolean).join(' · ')}
                </td>
                <td className="px-4 py-3">
                  <StatusDot active={Boolean(s.is_active)} label={s.is_active ? (s.status || 'Aktif') : 'Gizli'} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dash-text-2 hover:bg-dash-raised"
                      title="Siteyi aç"
                    >
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </a>
                    <GhostBtn className="h-8 px-2.5 text-[12px]" onClick={() => openEdit(s)}>
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Düzenle</span>
                    </GhostBtn>
                    <DangerBtn onClick={() => handleDelete(s)}>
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
