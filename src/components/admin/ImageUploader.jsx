import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, Upload } from 'lucide-react';
import { adminFetch } from '../../lib/api';
import { inputCls } from './AdminShared';

async function compressImage(file, maxWidth = 1280, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      let dataUrl = canvas.toDataURL('image/webp', quality);
      if (!dataUrl.startsWith('data:image/webp')) {
        dataUrl = canvas.toDataURL('image/jpeg', quality);
      }
      resolve(dataUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Görsel okunamadı'));
    };
    img.src = objectUrl;
  });
}

export function CoverUploader({ value, onChange, onError }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);

  async function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      onError?.('Lütfen bir görsel dosyası seçin (PNG, JPG, WebP)');
      return;
    }
    setBusy(true);
    try {
      const dataUrl = await compressImage(file);
      const res = await adminFetch('/api/admin/upload', { method: 'POST', body: { dataUrl } });
      if (res.url) onChange(res.url);
    } catch (err) {
      onError?.(err.message || 'Yükleme başarısız');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`relative overflow-hidden rounded-xl border border-dashed transition-colors ${
          drag ? 'border-sun bg-sun/10' : 'border-white/15 bg-dash-deep'
        }`}
      >
        {value ? (
          <div className="relative aspect-[16/9] max-h-56 w-full bg-dash-raised">
            <img src={value} alt="Kapak önizleme" className="h-full w-full object-cover" />
            <div className="absolute right-2.5 top-2.5 flex gap-1.5">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-dash-deep/90 px-2.5 text-[12px] text-dash-text hover:bg-dash-raised"
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Değiştir</span>
              </button>
              <button
                type="button"
                onClick={() => onChange('')}
                aria-label="Kapağı kaldır"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-dash-deep/90 text-[#e5484d] hover:bg-dash-raised"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 px-4 py-8 text-center text-dash-text-2 hover:text-dash-text"
          >
            {busy ? (
              <Loader2 className="h-6 w-6 animate-spin text-sun" strokeWidth={1.75} />
            ) : (
              <ImagePlus className="h-6 w-6 text-dash-muted" strokeWidth={1.75} />
            )}
            <span className="text-[13px] font-medium">
              {busy ? 'Görsel optimize edilip yükleniyor' : 'Kapak görseli yükle veya sürükle bırak'}
            </span>
            <span className="text-[12px] text-dash-muted">PNG, JPG, WebP — otomatik sıkıştırılır</span>
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>

      <input
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="veya harici görsel URL yapıştır (https://...)"
        className={inputCls}
      />
    </div>
  );
}

export function GalleryUploader({ value = [], onChange, onError }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  async function handleFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    setBusy(true);
    try {
      const uploaded = [];
      for (const file of files.slice(0, 6)) {
        const dataUrl = await compressImage(file);
        const res = await adminFetch('/api/admin/upload', { method: 'POST', body: { dataUrl } });
        if (res.url) uploaded.push(res.url);
      }
      if (uploaded.length) onChange([...(value || []), ...uploaded]);
    } catch (err) {
      onError?.(err.message || 'Galeri yüklemesi başarısız');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {(value || []).map((url, idx) => (
          <div key={idx} className="group relative aspect-video overflow-hidden rounded-lg border border-white/10 bg-dash-raised">
            <img src={url} alt={`Ekran ${idx + 1}`} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, i) => i !== idx))}
              aria-label="Görseli sil"
              className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-dash-deep/90 text-[#e5484d] opacity-90 hover:opacity-100"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        ))}

        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="flex aspect-video cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-white/15 bg-dash-deep text-[12px] text-dash-text-2 hover:border-sun hover:text-dash-text"
        >
          {busy ? (
            <Loader2 className="h-5 w-5 animate-spin text-sun" strokeWidth={1.75} />
          ) : (
            <ImagePlus className="h-5 w-5 text-dash-muted" strokeWidth={1.75} />
          )}
          <span>{busy ? 'Yükleniyor' : 'Görsel ekle'}</span>
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
    </div>
  );
}
