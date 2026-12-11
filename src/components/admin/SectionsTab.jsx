import React, { useEffect, useState } from 'react';
import { adminFetch } from '../../lib/api';
import { mergeSections } from '../../lib/sections';
import { Field, PrimaryBtn, inputCls, textareaCls } from './AdminShared';

function Toggle({ checked, onChange, label }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-dash-text-2">
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-sun"
      />
      <span>{label}</span>
    </label>
  );
}

export function SectionsTab({ settings, onReload, onToast }) {
  const [form, setForm] = useState(() => mergeSections({}));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!settings) return;
    let parsed = {};
    try {
      parsed = settings.raw?.site_sections_json ? JSON.parse(settings.raw.site_sections_json) : {};
    } catch (_) {}
    setForm(mergeSections(parsed));
  }, [settings]);

  const setField = (section, key, val) => {
    setForm((prev) => ({ ...prev, [section]: { ...prev[section], [key]: val } }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminFetch('/api/admin/settings', {
        method: 'PUT',
        body: { site_sections_json: form }
      });
      onToast('Tüm sayfa ve bölüm ayarları güncellendi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="text-[22px] font-medium text-dash-text">Sayfalar ve bölümler</h2>
          <p className="text-[13px] text-dash-muted">Ana sayfadaki her bölümü açıp kapatabilir, tüm sayfa başlıklarını düzenleyebilirsin</p>
        </div>
        <PrimaryBtn type="submit" disabled={saving}>
          {saving ? 'Kaydediliyor' : 'Tümünü kaydet'}
        </PrimaryBtn>
      </div>

      {/* Hero */}
      <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[15px] font-medium text-dash-text">Ana Sayfa · Hero (Giriş Alanı)</h3>
          <Toggle
            checked={form.hero.showGlobe}
            onChange={(v) => setField('hero', 'showGlobe', v)}
            label="3B Küre animasyonu aktif"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Üst etiket">
            <input value={form.hero.eyebrow} onChange={(e) => setField('hero', 'eyebrow', e.target.value)} className={inputCls} />
          </Field>
          <Field label="Ana başlık">
            <input value={form.hero.title} onChange={(e) => setField('hero', 'title', e.target.value)} className={inputCls} />
          </Field>
        </div>
        <Field label="Alt açıklama">
          <textarea rows={2} value={form.hero.subtitle} onChange={(e) => setField('hero', 'subtitle', e.target.value)} className={textareaCls} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Birincil buton">
            <input value={form.hero.primaryCta} onChange={(e) => setField('hero', 'primaryCta', e.target.value)} className={inputCls} />
          </Field>
          <Field label="İkincil buton">
            <input value={form.hero.secondaryCta} onChange={(e) => setField('hero', 'secondaryCta', e.target.value)} className={inputCls} />
          </Field>
        </div>
      </section>

      {/* Marquee */}
      <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[15px] font-medium text-dash-text">Akan Ekosistem Şeridi (Marquee)</h3>
          <Toggle
            checked={form.marquee.visible}
            onChange={(v) => setField('marquee', 'visible', v)}
            label="Görünür"
          />
        </div>
        <Field label="Şerit öğeleri (virgülle ayır)">
          <input value={form.marquee.items} onChange={(e) => setField('marquee', 'items', e.target.value)} className={inputCls} />
        </Field>
      </section>

      {/* Games, Apps, Websites */}
      {[
        { key: 'games', label: 'Oyunlar Bölümü & /oyunlar Sayfası' },
        { key: 'apps', label: 'Mobil Uygulamalar Bölümü & /uygulamalar Sayfası' },
        { key: 'websites', label: 'Web Sitelerimiz Bölümü & /web-siteleri Sayfası' },
        { key: 'blogs', label: 'Blog Bölümü & /blog Sayfası' }
      ].map(({ key, label }) => (
        <section key={key} className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[15px] font-medium text-dash-text">{label}</h3>
            <Toggle
              checked={form[key].visible}
              onChange={(v) => setField(key, 'visible', v)}
              label="Ana sayfada göster"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Ana sayfa bölüm başlığı">
              <input value={form[key].title} onChange={(e) => setField(key, 'title', e.target.value)} className={inputCls} />
            </Field>
            <Field label="Alt sayfa ana başlığı">
              <input value={form[key].pageTitle} onChange={(e) => setField(key, 'pageTitle', e.target.value)} className={inputCls} />
            </Field>
          </div>
          <Field label="Alt sayfa açıklaması">
            <textarea rows={2} value={form[key].pageDesc} onChange={(e) => setField(key, 'pageDesc', e.target.value)} className={textareaCls} />
          </Field>
        </section>
      ))}

      {/* Videos & Contact */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[15px] font-medium text-dash-text">Son Videolar Bölümü</h3>
            <Toggle
              checked={form.videos.visible}
              onChange={(v) => setField('videos', 'visible', v)}
              label="Görünür"
            />
          </div>
          <Field label="Bölüm başlığı">
            <input value={form.videos.title} onChange={(e) => setField('videos', 'title', e.target.value)} className={inputCls} />
          </Field>
        </section>

        <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[15px] font-medium text-dash-text">İletişim Bölümü</h3>
            <Toggle
              checked={form.contact.visible}
              onChange={(v) => setField('contact', 'visible', v)}
              label="Görünür"
            />
          </div>
          <Field label="Başlık">
            <input value={form.contact.title} onChange={(e) => setField('contact', 'title', e.target.value)} className={inputCls} />
          </Field>
          <Field label="Açıklama">
            <textarea rows={2} value={form.contact.desc} onChange={(e) => setField('contact', 'desc', e.target.value)} className={textareaCls} />
          </Field>
        </section>
      </div>
    </form>
  );
}
