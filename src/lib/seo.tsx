// biome-ignore-all lint/security/noDangerouslySetInnerHtml: JSON-LD is escaped before rendering.
import type { Metadata } from 'next';
import { site } from '@/data/site';
import { coverOg } from '@/lib/covers';
import type { NoteCover } from '@/lib/note-cover';
import { absoluteUrl } from '@/lib/url';

type Feed = { title: string; path: string };

type Options = {
  title?: string;
  description?: string;
  path: string;
  type?: 'website' | 'article';
  cover?: NoteCover;
  published?: Date;
  modified?: Date;
  tags?: string[];
  noindex?: boolean;
  canonical?: string;
  seriesFeed?: Feed;
};

export function pageMetadata({
  title,
  description = site.description,
  path,
  type = 'website',
  cover,
  published,
  modified,
  tags = [],
  noindex = false,
  canonical,
  seriesFeed,
}: Options): Metadata {
  const pageTitle = title && title !== site.title ? `${title} · ${site.name}` : site.title;
  const image = cover
    ? { ...coverOg(cover.name), alt: cover.alt }
    : { url: site.seo.image, width: 1200, height: 630, alt: pageTitle };
  const feeds: Array<{ url: string; title: string }> = [];
  if (seriesFeed) {
    feeds.push({ url: seriesFeed.path, title: `${seriesFeed.title} · RSS` });
  }
  feeds.push({ url: '/rss.xml', title: `${site.name} · RSS` });

  let canonicalTarget = canonical;
  if (!canonicalTarget && !noindex) canonicalTarget = path;

  return {
    title: pageTitle,
    description,
    alternates: {
      ...(canonicalTarget ? { canonical: canonicalTarget } : {}),
      types: {
        'application/rss+xml': feeds,
      },
    },
    openGraph: {
      type,
      locale: site.locale.replace('-', '_'),
      siteName: site.name,
      title: pageTitle,
      description,
      url: path,
      images: [image],
      ...(type === 'article'
        ? {
            publishedTime: published?.toISOString(),
            ...(modified ? { modifiedTime: modified.toISOString() } : {}),
            tags,
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}

type JsonLdOptions = {
  schemaType:
    | 'WebSite'
    | 'WebPage'
    | 'CollectionPage'
    | 'SearchResultsPage'
    | 'Article'
    | 'BlogPosting';
  title?: string;
  description: string;
  path: string;
  cover?: NoteCover;
  published?: Date;
  modified?: Date;
  tags?: string[];
};

export function jsonLd({
  schemaType,
  title,
  description,
  path,
  cover,
  published,
  modified,
  tags = [],
}: JsonLdOptions): string {
  const canonical = absoluteUrl(path);
  const author = {
    '@type': 'Person',
    name: site.author.name,
    url: absoluteUrl('/#about'),
    sameAs: site.author.github,
  };
  const article = schemaType === 'Article' || schemaType === 'BlogPosting';
  const data = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    name: title ?? site.title,
    url: canonical,
    description,
    inLanguage: site.locale,
    author,
    isPartOf:
      schemaType === 'WebSite'
        ? undefined
        : {
            '@type': 'WebSite',
            name: site.title,
            url: absoluteUrl('/'),
          },
    ...(article
      ? {
          headline: title,
          datePublished: published?.toISOString(),
          dateModified: modified?.toISOString(),
          mainEntityOfPage: canonical,
          image: cover ? absoluteUrl(coverOg(cover.name).url) : absoluteUrl(site.seo.image),
          keywords: tags.join(', '),
          publisher: {
            '@type': 'Person',
            name: site.author.name,
            url: absoluteUrl('/#about'),
          },
        }
      : {}),
  };
  return JSON.stringify(data).replace(/</g, String.raw`\u003c`);
}

export function JsonLd({ data }: Readonly<{ data: string }>) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: data }} />;
}
