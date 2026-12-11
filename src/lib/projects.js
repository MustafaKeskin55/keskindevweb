export const MOBILE_APPS = [
  {
    id: 'ticko',
    slug: 'ticko',
    name: 'TİCKO',
    category: 'Mobil Uygulama',
    status: 'Yayında',
    highlight: 'Canlı Co-Focus odaları, akıllı alarmlar ve bulut notlar',
    shortDescription: 'Odaklanma zamanlayıcısı, Co-Focus odaları, alarmlar, notlar ve başarımlar sunan üretkenlik uygulaması.',
    fullDescription:
      'TİCKO; bireysel ve grup odaklanma seansları (Co-Focus), akıllı alarmlar, bulut senkronize notlar ve oyunlaştırılmış başarım sistemiyle günlük üretkenliği artırmak için tasarlanmış çok platformlu mobil uygulamadır.',
    features: [
      'Co-Focus odaları ile başkalarıyla canlı odaklanma seansları',
      'Kişiselleştirilebilir alarmlar ve çalışma zamanlayıcıları',
      'Cihazlar arası senkronize notlar ve görev takibi',
      'Puan, seri ve başarım sistemi'
    ],
    platforms: ['Android', 'iOS'],
    techStack: ['React Native', 'Expo', 'TypeScript', 'Cloudflare'],
    links: {
      webDemo: 'https://ticko.keskindev.com/'
    }
  },
  {
    id: 'mumin-pusulasi',
    slug: 'mumin-pusulasi',
    name: 'Mümin Pusulası',
    category: 'Mobil Uygulama',
    status: 'Yayında',
    highlight: 'Diyanet uyumlu vakitler, canlı kıble pusulası ve 8 widget',
    shortDescription: 'Ezan vakitleri, kıble pusulası ve masaüstü widget destekli mobil yaşam uygulaması.',
    fullDescription:
      'Mümin Pusulası; hassas Diyanet uyumlu ezan vakitleri, sensör kalibrasyonlu manyetik kıble pusulası, Kur-an dinleme ve çoklu ana ekran widget desteğiyle geliştirilmiş kapsamlı bir mobil uygulamadır.',
    features: [
      'Konum bazlı hassas ezan vakitleri ve hatırlatıcı bildirimler',
      'Manyetik sensör filtrelemeli canlı kıble pusulası',
      'Çoklu ana ekran widget tasarımları ve karanlık tema',
      'Web ve Android üzerinden hızlı erişim'
    ],
    platforms: ['Android'],
    techStack: ['Flutter', 'Dart', 'Cloudflare Workers'],
    links: {
      webDemo: 'https://muminpusulasi.keskindev.com/',
      playStore: 'https://play.google.com/store/apps/details?id=com.muminpusulasi.app'
    }
  },
  {
    id: 'proje-odak',
    slug: 'proje-odak',
    name: 'Proje Odak',
    category: 'Mobil Uygulama',
    status: 'Geliştiriliyor',
    highlight: 'Hedef, kilometre taşı ve günlük odak akışı tek ekranda',
    shortDescription: 'Proje, hedef ve görev süreçlerini tek merkezden planlamak ve takip etmek için geliştirilen mobil uygulama.',
    fullDescription:
      'Proje Odak; bireysel üreticilerin ve ekiplerin projelerini, kilometre taşlarını ve günlük görevlerini dağınıklıktan kurtarıp tek bir akışta yönetmesini sağlayan mobil odak ve proje takip uygulamasıdır.',
    features: [
      'Proje bazlı görev ve hedef takibi',
      'Günlük odak listesi ve ilerleme özeti',
      'Sade, hızlı ve dikkat dağıtmayan mobil arayüz'
    ],
    platforms: ['Android', 'iOS'],
    techStack: ['Flutter', 'Cloudflare D1'],
    links: {}
  },
  {
    id: 'stokbi',
    slug: 'stokbi',
    name: 'Stokbi',
    category: 'Mobil & Web',
    status: 'Yayında',
    highlight: 'Anlık stok giriş-çıkış, kritik seviye ve hızlı envanter',
    shortDescription: 'İşletmeler için hızlı stok, envanter ve ürün takip uygulaması.',
    fullDescription:
      'Stokbi; küçük ve orta ölçekli işletmelerin ürün giriş-çıkış, kritik stok seviyesi ve envanter hareketlerini hem mobilde hem webde anlık takip edebilmesi için geliştirilmiş stok otomasyon uygulamasıdır.',
    features: [
      'Anlık stok giriş-çıkış ve envanter takibi',
      'Hızlı arama ve kategori bazlı ürün yönetimi',
      'Mobil ve web üzerinden senkronize kullanım'
    ],
    platforms: ['Android', 'Web'],
    techStack: ['React', 'Cloudflare Workers', 'D1 SQL'],
    links: {
      webDemo: 'https://stokbi-web.mustafakeskin2655.workers.dev/'
    }
  }
];

export const WEB_SITES = [
  {
    id: 'site-mumin-pusulasi',
    name: 'Mümin Pusulası Web',
    domain: 'muminpusulasi.keskindev.com',
    displayDomain: 'muminpusulasi.keskindev.com',
    status: 'Canlı Sistem',
    module: 'Vakit & Kıble Portalı',
    category: 'Web Uygulaması',
    noIframe: true,
    description: 'Ezan vakitleri, namaz takvimi ve Mümin Pusulası resmi web portalı.',
    url: 'https://muminpusulasi.keskindev.com/'
  },
  {
    id: 'site-yonetimi',
    name: 'Site Yönetimi',
    domain: 'siteyonetim.keskindev.com',
    displayDomain: 'siteyonetim.keskindev.com',
    status: 'Canlı Sistem',
    module: 'Aidat, Kasa & Duyuru',
    category: 'SaaS & Otomasyon',
    description: 'Apartman ve site aidat tahsilatı, kasa takibi ve dijital yönetim platformu.',
    url: 'https://siteyonetim.keskindev.com/'
  },
  {
    id: 'site-organik-tarim',
    name: 'Organik Tarım',
    domain: 'projectorganiktarim.keskindev.com',
    displayDomain: 'projectorganiktarim.keskindev.com',
    status: 'Canlı Sistem',
    module: 'Ürün & Süreç Vitrini',
    category: 'Web Platformu',
    description: 'Tarım ve organik üretim süreçleri için modern kurumsal web platformu.',
    url: 'https://projectorganiktarim.keskindev.com/'
  },
  {
    id: 'site-ticko',
    name: 'TİCKO Web',
    domain: 'ticko.keskindev.com',
    displayDomain: 'ticko.keskindev.com',
    status: 'Canlı Sistem',
    module: 'Co-Focus & Notlar',
    category: 'Üretkenlik',
    description: 'TİCKO odaklanma ve görev yönetimi platformunun web arayüzü.',
    url: 'https://ticko.keskindev.com/'
  },
  {
    id: 'site-stokbi',
    name: 'Stokbi Web',
    domain: 'stokbi-web.mustafakeskin2655.workers.dev',
    displayDomain: 'stokbi · bulut web paneli',
    status: 'Canlı Sistem',
    module: 'Stok & Envanter Paneli',
    category: 'Stok & Envanter',
    description: 'Tarayıcıdan anlık stok ve envanter yönetimi için Stokbi web paneli.',
    url: 'https://stokbi-web.mustafakeskin2655.workers.dev/'
  }
];

export const WEB_PROJECTS = [
  ...MOBILE_APPS,
  {
    id: 'site-yonetimi',
    slug: 'site-yonetimi',
    name: 'Site Yönetimi',
    category: 'SaaS & Otomasyon',
    status: 'Yayında',
    highlight: 'Şeffaf aidat takibi, gelir-gider bilançosu ve sakin portalı',
    shortDescription: 'Apartman ve site aidat tahsilatı, kasa takibi, duyuru ve dijital yönetim otomasyonu.',
    fullDescription:
      'Site Yönetimi; apartman, rezidans ve site yöneticilerinin aidat, gelir-gider, kasa raporu ve sakin duyurularını şeffaf ve hızlı şekilde yönetmesini sağlayan bulut tabanlı otomasyon yazılımıdır.',
    features: [
      'Otomatik aidat takibi ve şeffaf gelir-gider bilançosu',
      'Blok, daire ve sakin yönetim ekranları',
      'Anlık duyuru ve talep bildirim akışı'
    ],
    platforms: ['Web', 'Mobil'],
    techStack: ['React', 'Node.js', 'SQL'],
    links: { webDemo: 'https://siteyonetim.keskindev.com/' }
  }
];
