export const DEFAULT_SECTIONS = {
  hero: {
    eyebrow: 'KeskinDev · Yazılım & Teknoloji',
    title: 'Mobil, web, otomasyon ve oyun teknolojileri',
    subtitle: 'Fikirden canlı ürüne: mobil uygulamalar, bulut tabanlı web sistemleri, kurumsal otomasyonlar ve Seyir Games oyunları geliştiriyoruz.',
    primaryCta: 'Projeleri incele',
    secondaryCta: 'İletişime geç',
    showGlobe: true
  },
  marquee: {
    visible: true,
    items: 'Seyir Games, Ada Medeniyeti, Masalya, TİCKO, Mümin Pusulası, Proje Odak, Stokbi, Site Yönetimi, Organik Tarım'
  },
  games: {
    visible: true,
    title: 'Oyunlarımız',
    pageTitle: 'Web ve Mobil Oyunlar',
    pageDesc: 'Seyir Games çatısında geliştirdiğimiz tarayıcıda anında oynanan web oyunları ve çocuklar için eğitici mobil oyun dünyası.'
  },
  apps: {
    visible: true,
    title: 'Mobil Uygulamalar',
    pageTitle: 'Mobil Uygulamalar',
    pageDesc: 'Günlük yaşam, odaklanma, proje yönetimi ve stok takibi için geliştirdiğimiz yüksek performanslı mobil uygulamalar.'
  },
  websites: {
    visible: true,
    title: 'Web Sitelerimiz',
    pageTitle: 'Web Sitelerimiz',
    pageDesc: 'Cloudflare kenar ağı ve modern web teknolojileriyle geliştirdiğimiz, aktif olarak yayında olan web platformlarının canlı vitrini.'
  },
  videos: {
    visible: true,
    title: 'Son Videolar'
  },
  blogs: {
    visible: true,
    title: 'Geliştirme Notları',
    pageTitle: 'Blog',
    pageDesc: 'Oyun geliştirme, mobil mimari ve projelerde öğrendiğimiz teknik notlar.'
  },
  contact: {
    visible: true,
    title: 'Projeniz veya iş birliği için ulaşın',
    desc: 'Oyun geliştirme, mobil yazılım, otomasyon sistemleri veya dijital içerik iş birlikleri için doğrudan mesaj gönderebilirsiniz.'
  }
};

export function mergeSections(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const out = {};
  for (const key of Object.keys(DEFAULT_SECTIONS)) {
    out[key] = { ...DEFAULT_SECTIONS[key], ...(src[key] || {}) };
  }
  return out;
}
