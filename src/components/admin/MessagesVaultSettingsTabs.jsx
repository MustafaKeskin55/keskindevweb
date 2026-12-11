import React, { useEffect, useState } from 'react';
import { Check, Copy, Pause, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { adminFetch } from '../../lib/api';
import { DangerBtn, Field, GhostBtn, Modal, PrimaryBtn, StatusDot, inputCls, textareaCls } from './AdminShared';

export function MessagesTab({ messages, onReload, onToast }) {
  const markRead = async (id) => {
    try {
      await adminFetch(`/api/admin/messages/${id}/read`, { method: 'PATCH' });
      onToast('Okundu olarak işaretlendi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Mesajı silmek istediğine emin misin?')) return;
    try {
      await adminFetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
      onToast('Mesaj silindi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[22px] font-medium text-dash-text">Gelen mesajlar</h2>
        <p className="text-[13px] text-dash-muted">İletişim formundan gelen talepler</p>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 bg-dash-card p-10 text-center text-[14px] text-dash-text-2">
          Gelen kutusu boş.
        </div>
      ) : (
        <div className="grid gap-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-xl border p-5 ${
                m.status === 'new' ? 'border-sun/40 bg-dash-card' : 'border-white/[0.08] bg-dash-card/70'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-dash-text">{m.name}</span>
                    {m.status === 'new' && (
                      <span className="rounded bg-sun/20 px-1.5 py-0.5 font-mono text-[11px] text-sun">Yeni</span>
                    )}
                  </div>
                  <div className="mt-0.5 font-mono text-[12px] text-dash-muted">
                    {m.email}
                    {m.phone ? ` · ${m.phone}` : ''} · {m.created_at}
                  </div>
                </div>
                <div className="flex gap-2">
                  {m.status === 'new' && (
                    <GhostBtn className="h-8 px-2.5 text-[12px]" onClick={() => markRead(m.id)}>
                      <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Okundu</span>
                    </GhostBtn>
                  )}
                  <DangerBtn onClick={() => remove(m.id)}>
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </DangerBtn>
                </div>
              </div>
              {m.subject && <div className="mt-3 text-[13px] font-medium text-dash-text-2">{m.subject}</div>}
              <p className="mt-2 whitespace-pre-wrap text-[14px] leading-relaxed text-dash-text-2">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const EMPTY_AD = {
  appId: '',
  appName: '',
  network: 'Google AdMob',
  platform: 'Android',
  unitType: 'Banner',
  adUnitId: '',
  testMode: false,
  status: 'active',
  notes: ''
};

export function AdKeysTab({ adKeys, apps, onReload, onToast }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_AD);
  const [copiedId, setCopiedId] = useState('');
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditingId(null);
    const first = apps[0];
    setForm({ ...EMPTY_AD, appId: first?.id || 'seyir-games', appName: first?.name || 'Seyir Games' });
    setModalOpen(true);
  };

  const openEdit = (k) => {
    setEditingId(k.id);
    setForm({
      appId: k.appId || '',
      appName: k.appName || '',
      network: k.network || 'Google AdMob',
      platform: k.platform || 'Android',
      unitType: k.unitType || 'Banner',
      adUnitId: k.adUnitId || '',
      testMode: Boolean(k.testMode),
      status: k.status || 'active',
      notes: k.notes || ''
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const path = editingId ? `/api/admin/ad-keys/${editingId}` : '/api/admin/ad-keys';
      await adminFetch(path, { method: editingId ? 'PUT' : 'POST', body: form });
      setModalOpen(false);
      onToast(editingId ? 'Reklam kimliği güncellendi' : 'Kasaya eklendi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (k) => {
    try {
      await adminFetch(`/api/admin/ad-keys/${k.id}/toggle`, { method: 'PATCH' });
      onToast('Durum güncellendi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    }
  };

  const remove = async (k) => {
    if (!window.confirm('Bu reklam kimliğini silmek istediğine emin misin?')) return;
    try {
      await adminFetch(`/api/admin/ad-keys/${k.id}`, { method: 'DELETE' });
      onToast('Silindi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    }
  };

  const copyText = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-medium text-dash-text">Reklam kasası</h2>
          <p className="text-[13px] text-dash-muted">Özel alan — halka açık API&apos;lerde listelenmez, /app-ads.txt buradan beslenir</p>
        </div>
        <PrimaryBtn onClick={openNew}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Yeni birim</span>
        </PrimaryBtn>
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-dash-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-white/[0.08] text-dash-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Uygulama / Ağ</th>
              <th className="px-4 py-3 font-medium">Tür</th>
              <th className="px-4 py-3 font-medium">Birim kimliği</th>
              <th className="px-4 py-3 font-medium">Durum</th>
              <th className="px-4 py-3 text-right font-medium">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {adKeys.map((k) => (
              <tr key={k.id} className="hover:bg-dash-raised/50">
                <td className="px-4 py-3">
                  <div className="font-medium text-dash-text">{k.appName}</div>
                  <div className="font-mono text-[11px] text-dash-muted">
                    {k.network} · {k.platform}
                  </div>
                </td>
                <td className="px-4 py-3 text-dash-text-2">{k.unitType}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <code className="rounded bg-dash-deep px-2 py-1 font-mono text-[12px] text-dash-text">
                      {k.adUnitId}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyText(k.id, k.adUnitId)}
                      className="cursor-pointer rounded p-1 text-dash-muted hover:bg-dash-raised hover:text-dash-text"
                      aria-label="Kopyala"
                    >
                      {copiedId === k.id ? (
                        <Check className="h-3.5 w-3.5 text-[#4cc38a]" strokeWidth={1.75} />
                      ) : (
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <StatusDot active={k.status === 'active'} label={k.status === 'active' ? 'Aktif' : 'Duraklatıldı'} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    <GhostBtn className="h-8 px-2" onClick={() => toggleStatus(k)} title="Durumu değiştir">
                      {k.status === 'active' ? (
                        <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
                      ) : (
                        <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                    </GhostBtn>
                    <GhostBtn className="h-8 px-2" onClick={() => openEdit(k)}>
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </GhostBtn>
                    <DangerBtn onClick={() => remove(k)}>
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </DangerBtn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} title={editingId ? 'Reklam birimini düzenle' : 'Yeni reklam birimi'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Uygulama">
              <select
                value={form.appId}
                onChange={(e) => {
                  const found = apps.find((a) => a.id === e.target.value);
                  setForm({ ...form, appId: e.target.value, appName: found?.name || e.target.value });
                }}
                className={inputCls}
              >
                {apps.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
                <option value="seyir-games">Seyir Games</option>
              </select>
            </Field>
            <Field label="Reklam ağı">
              <input required value={form.network} onChange={(e) => setForm({ ...form, network: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Platform">
              <select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} className={inputCls}>
                <option value="Android">Android</option>
                <option value="iOS">iOS</option>
                <option value="Web">Web</option>
              </select>
            </Field>
            <Field label="Birim türü">
              <select value={form.unitType} onChange={(e) => setForm({ ...form, unitType: e.target.value })} className={inputCls}>
                <option value="App ID">App ID</option>
                <option value="Banner">Banner</option>
                <option value="Geçiş (Interstitial)">Geçiş (Interstitial)</option>
                <option value="Ödüllü (Rewarded)">Ödüllü (Rewarded)</option>
                <option value="Açılış (App Open)">Açılış (App Open)</option>
                <option value="Yerel (Native)">Yerel (Native)</option>
              </select>
            </Field>
          </div>
          <Field label="Birim kimliği (Ad Unit ID) *">
            <input required value={form.adUnitId} onChange={(e) => setForm({ ...form, adUnitId: e.target.value })} className={`${inputCls} font-mono`} />
          </Field>
          <Field label="Not">
            <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputCls} />
          </Field>
          <div className="flex justify-end gap-2 border-t border-white/[0.08] pt-4">
            <GhostBtn type="button" onClick={() => setModalOpen(false)}>Vazgeç</GhostBtn>
            <PrimaryBtn type="submit" disabled={saving}>{saving ? 'Kaydediliyor' : 'Kaydet'}</PrimaryBtn>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function SettingsTab({ settings, onReload, onToast }) {
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!settings) return;
    const raw = settings.raw || {};
    setForm({
      home_title: raw.home_title || 'Oyun, yazılım ve dijital ürün stüdyosu',
      home_subtitle:
        raw.home_subtitle ||
        'Seyir Games çatısında web ve mobil oyunlar, KeskinDev tarafında ise mobil uygulamalar, otomasyon sistemleri ve dijital içerikler geliştiriyoruz.',
      home_cta_text: raw.home_cta_text || 'Projeleri incele',
      studio_name: raw.studio_name || 'Seyir Games',
      studio_text:
        raw.studio_text ||
        'Seyir Games, KeskinDev bünyesinde çocuklar ve tüm oyuncular için hızlı, renkli ve her cihazdan erişilebilen web oyunları geliştiren oyun stüdyosudur.',
      studio_logo_url: raw.studio_logo_url || '',
      social_youtube: raw.social_youtube || 'https://www.youtube.com/channel/UCTYThv6r5xXn78DlCOGKjIg',
      social_instagram: raw.social_instagram || '',
      social_tiktok: raw.social_tiktok || '',
      social_twitter: (!raw.social_twitter || raw.social_twitter === 'https://twitter.com/keskindev') ? 'https://x.com/keskindevv' : raw.social_twitter,
      social_github: raw.social_github || '',
      social_linkedin: (!raw.social_linkedin || raw.social_linkedin === 'https://linkedin.com/company/keskindev') ? 'https://www.linkedin.com/in/mustafakeskin5522967/' : raw.social_linkedin,
      social_playstore: raw.social_playstore || '',
      contact_email: raw.contact_email || 'iletisim@keskindev.com',
      contact_phone: raw.contact_phone || '',
      contact_address: raw.contact_address || 'Kayseri, Türkiye',
      seo_title: raw.seo_title || 'KeskinDev | Oyun, Yazılım ve Dijital Ürün Stüdyosu',
      seo_description: raw.seo_description || '',
      seo_keywords: raw.seo_keywords || '',
      footer_copyright: raw.footer_copyright || '© 2026 KeskinDev',
      admin_passcode: ''
    });
  }, [settings]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.admin_passcode) delete payload.admin_passcode;
      await adminFetch('/api/admin/settings', { method: 'PUT', body: payload });
      setForm((f) => ({ ...f, admin_passcode: '' }));
      onToast('Ayarlar kaydedildi');
      onReload();
    } catch (err) {
      onToast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-medium text-dash-text">Site ayarları</h2>
          <p className="text-[13px] text-dash-muted">Ana sayfa metinleri, Seyir Games, sosyal medya ve SEO</p>
        </div>
        <PrimaryBtn type="submit" disabled={saving}>
          {saving ? 'Kaydediliyor' : 'Değişiklikleri kaydet'}
        </PrimaryBtn>
      </div>

      <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
        <h3 className="text-[15px] font-medium text-dash-text">Ana sayfa ve Seyir Games</h3>
        <Field label="Ana başlık">
          <input value={form.home_title || ''} onChange={set('home_title')} className={inputCls} />
        </Field>
        <Field label="Alt açıklama">
          <textarea rows={2} value={form.home_subtitle || ''} onChange={set('home_subtitle')} className={textareaCls} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ana buton yazısı">
            <input value={form.home_cta_text || ''} onChange={set('home_cta_text')} className={inputCls} />
          </Field>
          <Field label="Stüdyo adı">
            <input value={form.studio_name || ''} onChange={set('studio_name')} className={inputCls} />
          </Field>
        </div>
        <Field label="Stüdyo açıklaması">
          <textarea rows={3} value={form.studio_text || ''} onChange={set('studio_text')} className={textareaCls} />
        </Field>
        <Field label="Stüdyo logosu URL (isteğe bağlı)">
          <input value={form.studio_logo_url || ''} onChange={set('studio_logo_url')} placeholder="Boş bırakırsan varsayılan rozet kullanılır" className={inputCls} />
        </Field>
      </section>

      <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
        <h3 className="text-[15px] font-medium text-dash-text">Sosyal medya</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="YouTube kanalı"><input value={form.social_youtube || ''} onChange={set('social_youtube')} className={inputCls} /></Field>
          <Field label="Instagram"><input value={form.social_instagram || ''} onChange={set('social_instagram')} className={inputCls} /></Field>
          <Field label="TikTok"><input value={form.social_tiktok || ''} onChange={set('social_tiktok')} className={inputCls} /></Field>
          <Field label="X / Twitter"><input value={form.social_twitter || ''} onChange={set('social_twitter')} className={inputCls} /></Field>
          <Field label="GitHub"><input value={form.social_github || ''} onChange={set('social_github')} className={inputCls} /></Field>
          <Field label="Google Play"><input value={form.social_playstore || ''} onChange={set('social_playstore')} className={inputCls} /></Field>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
        <h3 className="text-[15px] font-medium text-dash-text">İletişim ve SEO</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="E-posta"><input value={form.contact_email || ''} onChange={set('contact_email')} className={inputCls} /></Field>
          <Field label="Konum"><input value={form.contact_address || ''} onChange={set('contact_address')} className={inputCls} /></Field>
        </div>
        <Field label="SEO başlığı"><input value={form.seo_title || ''} onChange={set('seo_title')} className={inputCls} /></Field>
        <Field label="SEO açıklaması"><textarea rows={2} value={form.seo_description || ''} onChange={set('seo_description')} className={textareaCls} /></Field>
        <Field label="Alt bilgi telif yazısı"><input value={form.footer_copyright || ''} onChange={set('footer_copyright')} className={inputCls} /></Field>
      </section>

      <section className="space-y-4 rounded-xl border border-white/[0.08] bg-dash-card p-6">
        <h3 className="text-[15px] font-medium text-dash-text">Güvenlik</h3>
        <Field label="Yeni yönetici PIN (değiştirmek istemiyorsan boş bırak)">
          <input type="password" value={form.admin_passcode || ''} onChange={set('admin_passcode')} placeholder="Yeni şifre" className={inputCls} />
        </Field>
      </section>
    </form>
  );
}
