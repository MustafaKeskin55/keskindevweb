import React, { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import WebsitesGrid from '../components/WebsitesGrid';
import { publicGet } from '../lib/api';
import { mergeSections } from '../lib/sections';

export default function WebsitesPage() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    publicGet('/api/public/settings').then((d) => d && setSettings(d));
  }, []);

  const sec = mergeSections(settings?.sections);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f6f5f2] text-[#111214]">
      <Navbar youtubeUrl={settings?.social?.youtube} />

      <section className="bg-[#0e0f12] py-14 text-white md:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <p className="inline-flex items-center gap-2 font-mono text-[12px] text-white/65">
            <Globe className="h-3.5 w-3.5 text-[#e85d2a]" strokeWidth={1.75} />
            <span>Canlı platformlar</span>
          </p>
          <h1 className="mt-4 text-[34px] font-medium leading-[1.08] tracking-[-0.03em] text-white sm:text-[46px] md:text-[56px]">
            {sec.websites.pageTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-white/70 sm:text-[17px]">
            {sec.websites.pageDesc}
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 md:py-20">
        <WebsitesGrid />
      </main>

      <Footer copyright={settings?.footer?.copyright} address={settings?.contact?.address} />
    </div>
  );
}
