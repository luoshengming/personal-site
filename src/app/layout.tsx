import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { ServiceWorkerRegistration } from '@/components/service-worker-registration';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { site } from '@/data/site';
import themeScript from '@/lib/theme-script';
import { metadataBase, withBase } from '@/lib/url';
import './globals.css';

const geist = localFont({
  src: '../assets/fonts/geist-latin-wght-normal.woff2',
  variable: '--font-geist',
  weight: '100 900',
  display: 'swap',
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif'],
});

const geistMono = localFont({
  src: '../assets/fonts/geist-mono-latin-wght-normal.woff2',
  variable: '--font-geist-mono',
  weight: '100 900',
  display: 'swap',
  fallback: ['ui-monospace', 'SFMono-Regular', 'monospace'],
});

const newsreader = localFont({
  src: '../assets/fonts/newsreader-latin-wght-normal.woff2',
  variable: '--font-newsreader',
  weight: '200 800',
  display: 'swap',
  preload: true,
  fallback: ['Georgia', 'serif'],
});

export const metadata: Metadata = {
  metadataBase: metadataBase(),
  title: site.title,
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.author.name, url: site.author.github }],
  creator: site.author.name,
  publisher: site.author.name,
  referrer: 'strict-origin',
  icons: {
    icon: [{ url: withBase('/favicon.svg'), type: 'image/svg+xml' }],
    apple: [{ url: withBase('/apple-touch-icon.png'), sizes: '180x180' }],
  },
  openGraph: {
    type: 'website',
    locale: site.locale.replace('-', '_'),
    siteName: site.name,
    title: site.title,
    description: site.description,
    images: [
      {
        url: site.seo.image,
        width: 1200,
        height: 630,
        alt: site.title,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: site.title,
    description: site.description,
    images: [site.seo.image],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang={site.locale}
      className={`${geist.variable} ${geistMono.variable} ${newsreader.variable}`}
      suppressHydrationWarning
    >
      <head>
        <noscript
          // biome-ignore lint/security/noDangerouslySetInnerHtml: a noscript meta cannot be expressed as React children
          dangerouslySetInnerHTML={{
            __html: `<meta name="theme-color" content="${site.seo.themeColor.light}">`,
          }}
        />
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: the theme boot script must run before first paint */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans">
        <a
          href="#main"
          className="sr-only rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]"
        >
          跳到主要内容
        </a>

        <SiteHeader />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
