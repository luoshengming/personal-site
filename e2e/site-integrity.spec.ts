import { globSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative, resolve, sep } from 'node:path';
import { unescape as percentDecode } from 'node:querystring';
import { expect, test } from '@playwright/test';
import { site } from '../src/data/site';

const dist = process.env.SITE_DIST_DIR || resolve('out');
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').trim().replace(/\/+$/, '');
const root = new URL(`${base}/`, process.env.NEXT_PUBLIC_SITE_URL?.trim() || site.url);
const globalFeed = new URL('rss.xml', root).href;
const notesRoot = new URL('notes/', root).href;
const seriesRoot = new URL('notes/series/', root).href;
const legacyTopics = new URL('tags/', root).href;
const sitemapUrl = new URL('sitemap.xml', root).href;
const noindexPages = ['404.html', 'search/', 'tags/'].map((path) => new URL(path, root).href);
const files = new Map<string, string>();
const pages = new Map<string, Document>();

// One inert DOM parser for the entire build. No page scripts, network or navigation.
const { JSDOM } = createRequire(resolve('package.json'))('jsdom');
const { DOMParser } = new JSDOM().window as typeof globalThis;
const parser = new DOMParser();

function xml(url: string) {
  const file = files.get(url);
  if (!file) throw new Error(`Missing XML artifact: ${url}`);
  const doc = parser.parseFromString(readFileSync(file, 'utf8'), 'application/xml');
  expect(doc.querySelector('parsererror')?.textContent).toBeUndefined();
  return doc;
}

function attributes(doc: Document, selector: string, attr: string) {
  return [...doc.querySelectorAll(selector)].map((el) => el.getAttribute(attr) ?? '');
}

function schemaType(url: string) {
  const [section, slug] = url.slice(root.href.length).split('/');
  switch (section) {
    case '':
      return 'WebSite';
    case 'notes':
      return !slug || slug === 'series' ? 'CollectionPage' : 'BlogPosting';
    case 'projects':
      return slug ? 'Article' : 'CollectionPage';
    case 'tags':
      return 'CollectionPage';
    case 'search':
      return 'SearchResultsPage';
    default:
      return 'WebPage';
  }
}

// Compare URL segments independently so escaped delimiters stay inside their segment.
function fileUrl(url: URL) {
  const path = url.pathname
    .split('/')
    .map((part) => encodeURIComponent(percentDecode(part)))
    .join('/');
  return url.origin + path;
}

function resolves(value: string, baseUrl: URL, asset = false) {
  const target = URL.parse(value, baseUrl);
  if (!target || (asset && !value.trim())) return false;
  if (target.origin !== root.origin) return true;
  const path = fileUrl(target);
  const page = pages.get(path.replace(/\/index\.html$/, '/')) ?? pages.get(`${path}/`);
  if (asset) return files.has(path) && !page;
  if (!page) return files.has(path);

  const hash = target.hash.slice(1).split(':~:')[0];
  const id = percentDecode(hash);
  return (
    !id ||
    id.toLowerCase() === 'top' ||
    page.getElementById(id) !== null ||
    [...page.getElementsByName(id)].some((element) => element.localName === 'a')
  );
}

test.describe.configure({ mode: 'default' });
test.beforeAll(() => {
  for (const entry of globSync('**/*', { cwd: dist, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const filename = join(entry.parentPath, entry.name);
    const path = relative(dist, filename).split(sep).map(encodeURIComponent).join('/');
    const url = new URL(path, root).href;
    files.set(url, filename);
    if (!entry.name.endsWith('.html')) continue;
    if (path.startsWith('_not-found/') || path.startsWith('404/')) continue;
    pages.set(
      url.replace(/\/index\.html$/, '/'),
      parser.parseFromString(readFileSync(filename, 'utf8'), 'text/html'),
    );
  }
  expect(pages.has(root.href), 'built home page').toBe(true);
});

test('responsive image sources, manifest icons and og:url resolve across the build', () => {
  const broken = new Set<string>();
  let manifests = 0;
  for (const [source, doc] of pages) {
    const pageBase = new URL(doc.querySelector('base[href]')?.getAttribute('href') ?? '', source);
    for (const element of doc.querySelectorAll('img[srcset], source[srcset]')) {
      for (const candidate of (element.getAttribute('srcset') ?? '')
        .split(',')
        .map((entry) => entry.trim().split(/\s+/)[0])
        .filter(Boolean)) {
        if (!resolves(candidate, pageBase, true)) broken.add(`${source} → ${candidate}`);
      }
    }
    for (const href of attributes(doc, 'link[rel~="manifest"]', 'href')) {
      const url = new URL(href, pageBase).href;
      const file = files.get(url);
      expect(file, `${source} manifest`).toBeTruthy();
      if (!file) continue;
      manifests += 1;
      const manifest = JSON.parse(readFileSync(file, 'utf8'));
      expect(manifest.lang, url).toBe(site.locale);
      expect(manifest.icons?.length, url).toBeGreaterThan(0);
      for (const icon of manifest.icons ?? []) {
        if (!resolves(icon.src, new URL(url), true)) broken.add(`${url} → ${icon.src}`);
      }
    }
  }
  expect(manifests).toBeGreaterThan(0);
  expect([...broken]).toEqual([]);
});

test('keeps og:url aligned with each page URL and marks the site locale', () => {
  const ogLocale = site.locale.replaceAll('-', '_');
  for (const [url, doc] of pages) {
    if (url === legacyTopics) continue;
    expect(doc.documentElement.getAttribute('lang'), url).toBe(site.locale);
    expect(attributes(doc, 'meta[property="og:locale"]', 'content'), url).toEqual([ogLocale]);
    expect(attributes(doc, 'meta[property="og:url"]', 'content'), url).toEqual([url]);
  }
});

test('internal links, section fragments and local assets resolve across the build', () => {
  const broken = new Set<string>();
  for (const [source, doc] of pages) {
    const pageBase = new URL(doc.querySelector('base[href]')?.getAttribute('href') ?? '', source);
    const links = attributes(doc, 'a[href], area[href]', 'href');
    const assets = [
      ...attributes(doc, 'img[src], script[src], source[src]', 'src'),
      ...attributes(
        doc,
        'link[rel~="stylesheet"][href], link[rel~="preload"][href], link[rel~="modulepreload"][href], link[rel~="icon"][href], link[rel~="apple-touch-icon"][href], link[rel~="manifest"][href]',
        'href',
      ),
      ...attributes(doc, 'meta[property="og:image"], meta[name="twitter:image"]', 'content'),
    ];
    for (const [values, asset] of [
      [links, false],
      [assets, true],
    ] as const) {
      for (const value of new Set(values)) {
        if (!resolves(value, pageBase, asset)) broken.add(`${source} → ${value || '(empty URL)'}`);
      }
    }
  }
  expect([...broken]).toEqual([]);
});

test('each page has a main heading, sharing metadata and the intended indexing policy', () => {
  const titles = new Map<string, string>();
  for (const url of noindexPages) expect(pages.has(url), url).toBe(true);
  for (const [url, doc] of pages) {
    const headings = doc.querySelectorAll('h1');
    if (url === legacyTopics) {
      const target = new URL('search/#topics', root);
      expect(attributes(doc, 'meta[http-equiv="refresh" i]', 'content')).toEqual([
        `0;url=${target.pathname}${target.hash}`,
      ]);
      expect(attributes(doc, 'link[rel~="canonical"]', 'href')).toEqual([target.href]);
      expect(attributes(doc, 'meta[name="robots"]', 'content').join(',')).toContain('noindex');
      expect(headings[0].textContent?.trim()).toBe('主题目录已迁移');
      expect(doc.body.textContent).toContain('全部主题现在和搜索结果放在一起。');
      expect(
        [...doc.querySelectorAll('a[href]')].some(
          (anchor) =>
            anchor.getAttribute('href') === target.pathname + target.hash &&
            anchor.textContent?.includes('前往搜索页浏览主题'),
        ),
      ).toBe(true);
      const entities = [...doc.querySelectorAll('script[type="application/ld+json"]')]
        .flatMap((script) => JSON.parse(script.textContent))
        .flatMap((node) => node['@graph'] ?? node)
        .map((node) => ({ type: node['@type'], url: node.url }));
      expect(entities).toContainEqual({ type: 'CollectionPage', url: url });
      continue;
    }
    expect(headings.length, url).toBe(1);
    expect(headings[0].textContent?.trim(), url).toBeTruthy();
    expect(doc.title.trim(), url).toBeTruthy();
    expect(titles.get(doc.title), `duplicate title at ${url}`).toBeUndefined();
    titles.set(doc.title, url);
    for (const selector of [
      'meta[name="description"]',
      'meta[property="og:image"]',
      'meta[name="twitter:image"]',
    ]) {
      const values = attributes(doc, selector, 'content');
      expect(values, `${url} ${selector}`).toEqual([expect.stringMatching(/\S/)]);
      if (selector.includes('image'))
        expect(URL.parse(values[0])?.origin, `${url} ${selector}`).toBe(root.origin);
    }
    const robots = attributes(doc, 'meta[name="robots" i]', 'content')
      .join(',')
      .toLowerCase()
      .split(/[\s,]+/);
    const noindex = noindexPages.includes(url);
    expect(robots.includes('noindex') || robots.includes('none'), url).toBe(noindex);
    expect(attributes(doc, 'link[rel~="canonical"]', 'href'), url).toEqual(noindex ? [] : [url]);
    const entities = [...doc.querySelectorAll('script[type="application/ld+json"]')]
      .flatMap((script) => JSON.parse(script.textContent))
      .flatMap((node) => node['@graph'] ?? node)
      .map((node) => ({ type: node['@type'], url: node.url }));
    expect.soft(entities, url).toContainEqual({ type: schemaType(url), url });
  }
});

test('keeps ids unique and heading levels sequential on every page', () => {
  for (const [url, doc] of pages) {
    if (url === legacyTopics) continue;
    const ids = [...doc.querySelectorAll('[id]')].map((element) => element.id);
    expect(new Set(ids).size, `${url} duplicate id`).toBe(ids.length);

    const main = doc.querySelector('main') ?? doc.body;
    const levels = [...main.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((heading) =>
      Number(heading.localName.slice(1)),
    );
    expect(levels.length, `${url} headings`).toBeGreaterThan(0);
    expect(levels[0], `${url} first heading`).toBe(1);
    for (let index = 1; index < levels.length; index += 1) {
      expect(levels[index], `${url} heading ${index}`).toBeLessThanOrEqual(levels[index - 1] + 1);
    }
  }
});

test('nests archive note titles under their year heading', () => {
  const archive = pages.get(new URL('notes/', root).href);
  if (!archive) throw new Error('Missing notes archive');
  const years = [...archive.querySelectorAll('[data-archive-year]')];
  expect(years.length).toBeGreaterThan(0);
  for (const year of years) {
    const headings = [...year.children].filter((child) => child.localName === 'h3');
    expect(headings.length, 'year heading').toBe(1);
    expect(headings[0].textContent?.trim()).toMatch(/^\d{4}$/);
    expect(year.querySelectorAll('h4').length, 'note titles').toBeGreaterThan(0);
    expect(year.querySelectorAll('h3').length, 'stray h3').toBe(1);
  }
});

test('project journals follow the archive in reverse and omit empty sections', () => {
  const archive = pages.get(notesRoot);
  if (!archive) throw new Error('Missing notes archive');
  const notes = attributes(archive, '[data-note-row] a[href]', 'href')
    .map((path) => new URL(path, root).href)
    .reverse();
  expect(notes.length).toBeGreaterThan(0);
  const projects = new Map<string, string[]>();
  for (const [url, doc] of pages) {
    if (doc.querySelector('article[data-pagefind-filter="kind:project"]')) projects.set(url, []);
  }
  expect(projects.size).toBeGreaterThan(0);
  for (const note of notes) {
    const doc = pages.get(note);
    if (!doc) throw new Error(`Missing note ${note}`);
    for (const path of attributes(doc, 'a[data-related-project]', 'href')) {
      projects.get(new URL(path, root).href)?.push(note);
    }
  }
  for (const [project, expected] of projects) {
    const doc = pages.get(project);
    if (!doc) throw new Error(`Missing project ${project}`);
    expect(Boolean(doc.querySelector('.project-journal')), project).toBe(expected.length > 0);
    const actual = attributes(doc, '.project-journal a[href]', 'href').map(
      (path) => new URL(path, root).href,
    );
    expect(actual, project).toEqual(expected);
  }
});

test('publishes article structured data with an author-backed publisher', () => {
  let articles = 0;
  for (const [url, doc] of pages) {
    if (!doc.querySelector('meta[property="og:type"][content="article"]')) continue;
    articles += 1;
    const nodes = [...doc.querySelectorAll('script[type="application/ld+json"]')]
      .flatMap((script) => JSON.parse(script.textContent))
      .flatMap((node) => node['@graph'] ?? node);
    const article = nodes.find(
      (node) => node['@type'] === 'BlogPosting' || node['@type'] === 'Article',
    );
    expect(article, url).toBeTruthy();
    expect(article.publisher, url).toMatchObject({
      '@type': 'Person',
      name: site.author.name,
    });
    expect(URL.parse(article.publisher.url)?.origin, url).toBe(root.origin);
    expect(article.headline, url).toBeTruthy();
    expect(Date.parse(article.datePublished), url).not.toBeNaN();
    expect(URL.parse(article.image)?.origin, url).toBe(root.origin);
  }
  expect(articles).toBeGreaterThan(0);
});

test('the topic directory and each collection reflect the published content', () => {
  const articles = new Set<string>();
  const members = new Map<string, Set<string>>();
  for (const [url, doc] of pages) {
    if (!doc.querySelector('meta[property="og:type"][content="article"]')) continue;
    articles.add(url);
    for (const tag of attributes(doc, 'meta[property="article:tag"]', 'content')) {
      const target = new URL(`tags/${encodeURIComponent(tag)}/`, root).href;
      const entries = members.get(target) ?? new Set<string>();
      entries.add(url);
      members.set(target, entries);
    }
  }
  const search = pages.get(new URL('search/', root).href);
  const links = [
    ...(search?.querySelectorAll('section[aria-labelledby="topics"] a[href]') ?? []),
  ].filter((a) => new URL(a.getAttribute('href') ?? '', root).href.startsWith(legacyTopics));
  expect(links.length).toBe(members.size);
  for (const link of links) {
    const url = new URL(link.getAttribute('href') ?? '', root).href;
    const expected = members.get(url);
    const page = pages.get(url);
    if (!expected || !page) throw new Error(`Unexpected topic in directory: ${url}`);
    expect(Number.parseInt(link.querySelector('.topic-count')?.textContent ?? '', 10), url).toBe(
      expected.size,
    );
    const displayed = attributes(page, 'main a[href]', 'href')
      .map((href) => new URL(href, url).href)
      .filter((href) => articles.has(href));
    expect(displayed.sort(), url).toEqual([...expected].sort());
    const notes = [...expected].filter((href) => href.startsWith(notesRoot)).length;
    const projects = expected.size - notes;
    const summary = [notes && `${notes} 篇笔记`, projects && `${projects} 个项目`]
      .filter(Boolean)
      .join(' · ');
    expect(page.querySelector('main header p')?.textContent.trim(), url).toBe(summary);
    expect(page.querySelector('article a')?.textContent.trim(), url).toBe(
      notes ? '阅读笔记' : '查看项目',
    );
    members.delete(url);
  }
  expect([...members.keys()]).toEqual([]);
});

test('robots and the sitemap expose every indexable page exactly once', () => {
  const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
  expect(robots).toMatch(/^User-agent:\s*\*\s*$/im);
  expect(robots).toMatch(/^Allow:\s*\/\s*$/im);
  expect(robots).not.toMatch(/^Disallow:\s*\/\s*$/im);
  expect([...robots.matchAll(/^Sitemap:\s*(\S+)/gim)].map((match) => match[1])).toContain(
    sitemapUrl,
  );
  const sitemap = xml(sitemapUrl);
  expect(sitemap.documentElement.localName).toBe('urlset');
  const urls = [...sitemap.querySelectorAll('urlset > url > loc')].map((el) =>
    el.textContent.trim(),
  );
  expect(urls.sort()).toEqual(
    [...pages.keys()].filter((url) => !noindexPages.includes(url)).sort(),
  );
});

test('site and series subscriptions advertise feeds containing the published notes in date order', () => {
  const notes = [...pages].filter(
    ([url, doc]) =>
      url.startsWith(notesRoot) && doc.querySelector('meta[property="og:type"][content="article"]'),
  );
  const expected = new Map<string, string[]>([[globalFeed, notes.map(([url]) => url)]]);
  for (const [url, doc] of pages) {
    const feeds = attributes(doc, 'link[rel~="alternate"][type="application/rss+xml"]', 'href');
    const discovery = [globalFeed];
    if (url.startsWith(seriesRoot) && url !== seriesRoot) {
      const seriesFeed = new URL('rss.xml', url).href;
      discovery.push(seriesFeed);
      const chapters = attributes(doc, 'main ol a[href]', 'href').map(
        (href) => new URL(href, url).href,
      );
      expect(chapters.length, `series directory ${url}`).toBeGreaterThan(0);
      expected.set(seriesFeed, chapters);
    }
    expect(feeds.sort(), url).toEqual(discovery.sort());
  }
  expect([...files.keys()].filter((url) => url.endsWith('/rss.xml')).sort()).toEqual(
    [...expected.keys()].sort(),
  );
  for (const [url, members] of expected) {
    const feed = xml(url);
    expect(feed.documentElement.getAttribute('version'), url).toBe('2.0');
    for (const tag of ['title', 'description']) {
      expect(
        feed.querySelector(`rss > channel > ${tag}`)?.textContent.trim(),
        `${url} ${tag}`,
      ).toBeTruthy();
    }
    expect(feed.querySelector('rss > channel > link')?.textContent, url).toBe(
      new URL('./', url).href,
    );
    expect(feed.querySelector('rss > channel > language')?.textContent, url).toBe(site.locale);
    let previousDate = Number.POSITIVE_INFINITY;
    const links = [...feed.querySelectorAll('rss > channel > item')].map((item) => {
      const href = item.querySelector('link')?.textContent.trim() ?? '';
      const title = pages.get(href)?.querySelector('h1')?.textContent.trim();
      expect(title, `${url} → ${href}`).toBeTruthy();
      expect(item.querySelector('title')?.textContent.trim(), href).toBe(title);
      const date = Date.parse(item.querySelector('pubDate')?.textContent ?? '');
      expect(date, href).toBeLessThanOrEqual(previousDate);
      previousDate = date;
      return href;
    });
    expect(links.sort(), url).toEqual(members.sort());
  }
});
