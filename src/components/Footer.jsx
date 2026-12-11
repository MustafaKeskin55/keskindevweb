import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer({ copyright, address }) {
  return (
    <footer className="border-t border-slate-200 bg-white py-12">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center">
              <img src="/assets/logo.svg" alt="KeskinDev" className="h-8 w-auto" />
            </Link>
            <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-slate-500">
              Seyir Games çatısında oyunlar, KeskinDev tarafında mobil uygulamalar, otomasyon sistemleri ve dijital ürünler geliştiriyoruz.
            </p>
          </div>

          <div>
            <h4 className="text-[13px] font-semibold text-slate-900">Sayfalar</h4>
            <ul className="mt-3 space-y-2 text-[14px] text-slate-600">
              <li><Link to="/oyunlar" className="hover:text-blue-600">Oyunlar</Link></li>
              <li><Link to="/uygulamalar" className="hover:text-blue-600">Mobil Uygulamalar</Link></li>
              <li><Link to="/web-siteleri" className="hover:text-blue-600">Web Sitelerimiz</Link></li>
              <li><Link to="/blog" className="hover:text-blue-600">Blog</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[13px] font-semibold text-slate-900">Ürünler</h4>
            <ul className="mt-3 space-y-2 text-[14px] text-slate-600">
              <li><Link to="/oyun/ada-medeniyeti" className="hover:text-blue-600">Ada Medeniyeti</Link></li>
              <li><Link to="/oyun/masalya" className="hover:text-blue-600">Masalya</Link></li>
              <li><Link to="/proje/ticko" className="hover:text-blue-600">TİCKO</Link></li>
              <li><Link to="/proje/mumin-pusulasi" className="hover:text-blue-600">Mümin Pusulası</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[13px] font-semibold text-slate-900">Kurumsal</h4>
            <ul className="mt-3 space-y-2 text-[14px] text-slate-600">
              <li><a href="/#iletisim" className="hover:text-blue-600">İletişim</a></li>
              <li><a href="/privacy" className="hover:text-blue-600">Gizlilik Politikası</a></li>
              <li><Link to="/admin" className="hover:text-blue-600">Yönetim Paneli</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-6 text-[13px] text-slate-500">
          <span>{copyright || '© 2026 KeskinDev · Seyir Games'}</span>
          <span>{address || 'Türkiye'}</span>
        </div>
      </div>
    </footer>
  );
}
