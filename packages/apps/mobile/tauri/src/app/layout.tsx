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

export const metadata: Metadata = {
  title: 'Open Tear-Off Calendar',
  description:
    'An offline-first vertical tear-off calendar with lunar dates, local events, weather and a midnight tear animation — designed for retired phones and tablets.',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/icon-192.png' }],
  },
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
    </body>
  </html>
);

export default RootLayout;
