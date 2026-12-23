import { fileURLToPath } from 'node:url';
import createMDX from '@next/mdx';
import type { NextConfig } from 'next';

const rehypeTabbablePre = fileURLToPath(
  new URL('./src/lib/rehype-tabbable-pre.mjs', import.meta.url),
);

const rawBasePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').trim();
const basePath = rawBasePath === '/' ? '' : rawBasePath.replace(/\/+$/, '');

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

const withMDX = createMDX({
  extension: /\.(md|mdx)$/,
  options: {
    remarkPlugins: ['remark-gfm', 'remark-frontmatter'],
    rehypePlugins: [
      'rehype-slug',
      [
        'rehype-pretty-code',
        {
          theme: {
            light: 'github-light-high-contrast',
            dark: 'github-dark-high-contrast',
          },
          keepBackground: false,
        },
      ],
      rehypeTabbablePre,
    ],
  },
});

export default withMDX(nextConfig);
