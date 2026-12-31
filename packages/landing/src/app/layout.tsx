import type { Metadata } from 'next';
import {
  Caveat,
  Noto_Sans,
  Noto_Sans_JP,
  Noto_Sans_KR,
  Noto_Sans_SC,
  Noto_Sans_TC,
} from 'next/font/google';
import type { FC, ReactNode } from 'react';
import ServiceWorkerRegister from '@/components/molecules/ServiceWorkerRegister';
import './globals.css';

const notoSans = Noto_Sans({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  variable: '--font-noto-sans',
});
const notoSansJP = Noto_Sans_JP({
  preload: false,
  variable: '--font-noto-sans-jp',
});
const notoSansKR = Noto_Sans_KR({
  preload: false,
  variable: '--font-noto-sans-kr',
});
const notoSansSC = Noto_Sans_SC({
  preload: false,
  variable: '--font-noto-sans-sc',
});
const notoSansTC = Noto_Sans_TC({
  preload: false,
  variable: '--font-noto-sans-tc',
});
const caveat = Caveat({
  preload: false,
  variable: '--font-caveat',
});

const themeInit = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('tearoff-theme')||'tearoff-light';d.setAttribute('data-theme',t);}catch(e){}})();`;

const BASE =
  process.env.NODE_ENV === 'production' ? '/open.tear.off.calendar' : '';

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'Open Tear-Off Calendar',
      url: 'https://hieudoanm.github.io/open.tear.off.calendar',
      description:
        'An offline-first vertical tear-off calendar with lunar dates, local events, weather and a midnight tear animation — designed for retired phones and tablets.',
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Open Tear-Off Calendar',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      description:
        'An offline-first vertical tear-off calendar with lunar dates, local events, weather and a midnight tear animation — designed for retired phones and tablets.',
      url: 'https://hieudoanm.github.io/open.tear.off.calendar',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL('https://hieudoanm.github.io/open.tear.off.calendar'),
  title: {
    default: 'Open Tear-Off Calendar — a living calendar for old phones',
    template: '%s — Open Tear-Off Calendar',
  },
  description:
    'An offline-first vertical tear-off calendar with lunar dates, local events, weather and a midnight tear animation — designed for retired phones and tablets.',
  manifest: `${BASE}/manifest.json`,
  icons: {
    icon: [
      { url: `${BASE}/favicon.ico`, sizes: 'any' },
      { url: `${BASE}/favicon.svg`, type: 'image/svg+xml' },
    ],
    apple: [{ url: `${BASE}/icon-192.png` }],
  },
  keywords: [
    'tear-off calendar',
    'lunar calendar',
    'old phone display',
    'offline calendar',
    'vertical calendar',
    'open source',
  ],
  authors: [
    {
      name: 'hieudoanm',
      url: 'https://github.com/hieudoanm/open.tear.off.calendar',
    },
  ],
  category: 'utilities',
  openGraph: {
    title: 'Open Tear-Off Calendar',
    description:
      'Turn an old phone or tablet into a vertical tear-off calendar with lunar dates, weather, local events and offline support.',
    images: ['/og.png'],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
};

const RootLayout: FC<{ children: ReactNode }> = ({ children }) => (
  <html
    lang="en"
    data-theme="tearoff-light"
    suppressHydrationWarning
    className={`scroll-smooth antialiased motion-reduce:scroll-auto ${notoSans.variable} ${notoSansJP.variable} ${notoSansKR.variable} ${notoSansSC.variable} ${notoSansTC.variable} ${caveat.variable}`}>
    <body>
      <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      <ServiceWorkerRegister />
      {children}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
    </body>
  </html>
);

export default RootLayout;
