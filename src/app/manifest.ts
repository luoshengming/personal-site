import type { MetadataRoute } from 'next';
import { site } from '@/data/site';
import { withBase } from '@/lib/url';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'luoshengming.com',
    short_name: 'luoshengming',
    description: site.description,
    lang: site.locale,
    start_url: withBase('/'),
    scope: withBase('/'),
    display: 'standalone',
    theme_color: site.seo.themeColor.light,
    background_color: site.seo.themeColor.light,
    icons: [
      {
        src: withBase('/pwa-192x192.png'),
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: withBase('/pwa-512x512.png'),
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: withBase('/favicon.svg'),
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
    ],
  };
}
