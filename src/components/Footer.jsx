import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer({ copyright, address }) {
  return (
    <footer className="border-t border-black/[0.08] bg-[#f6f5f2] py-12 text-[#111214]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center">
              <img src="/assets/logo.svg" alt="KeskinDev" className="h-8 w-auto" />
            </Link>
            <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-[#52525b]">
              Seyir Games çatısında oyunlar, KeskinDev tarafında mobil uygulamalar, otomasyon sistemleri ve dijital ürünler geliştiriyoruz.
            </p>
          </div>

          <div>
            <h4 className="text-[13px] font-semibold text-[#111214]">Sayfalar</h4>
            <ul className="mt-3 space-y-2 text-[14px] text-[#52525b]">
              <li><Link to="/oyunlar" className="hover:text-[#e85d2a]">Oyunlar</Link></li>
              <li><Link to="/uygulamalar" className="hover:text-[#e85d2a]">Mobil Uygulamalar</Link></li>
              <li><Link to="/web-siteleri" className="hover:text-[#e85d2a]">Web Sitelerimiz</Link></li>
              <li><Link to="/blog" className="hover:text-[#e85d2a]">Blog</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[13px] font-semibold text-[#111214]">Ürünler</h4>
            <ul className="mt-3 space-y-2 text-[14px] text-[#52525b]">
              <li><Link to="/oyun/ada-medeniyeti" className="hover:text-[#e85d2a]">Ada Medeniyeti</Link></li>
              <li><Link to="/oyun/masalya" className="hover:text-[#e85d2a]">Masalya</Link></li>
              <li><Link to="/proje/ticko" className="hover:text-[#e85d2a]">TİCKO</Link></li>
              <li><Link to="/proje/mumin-pusulasi" className="hover:text-[#e85d2a]">Mümin Pusulası</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[13px] font-semibold text-[#111214]">Kurumsal</h4>
            <ul className="mt-3 space-y-2 text-[14px] text-[#52525b]">
              <li><a href="/#iletisim" className="hover:text-[#e85d2a]">İletişim</a></li>
              <li><a href="/privacy" className="hover:text-[#e85d2a]">Gizlilik Politikası</a></li>
              <li><Link to="/admin" className="hover:text-[#e85d2a]">Yönetim Paneli</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.08] pt-6 font-mono text-[12px] text-[#71717a]">
          <span>{copyright || '© 2026 KeskinDev · Seyir Games'}</span>
          <span>{address || 'Türkiye'}</span>
        </div>
      </div>
    </footer>
  );
}
