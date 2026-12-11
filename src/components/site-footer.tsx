import { Rss } from 'lucide-react';
import { GitHubIcon } from '@/components/icons/github-icon';
import { site } from '@/data/site';
import { withBase } from '@/lib/url';

const sites = [
  { label: '数字花园 .com', url: site.url },
  { label: '数字花园 .cn', url: site.author.site },
  { label: 'Luo Lab', url: site.author.lab },
];

export function SiteFooter() {
  return (
    <footer className="site-frame site-colophon" data-pagefind-ignore>
      <div className="footer-line">
        <div className="footer-signature">
          <a className="footer-owner" href={withBase('/')} title="数字花园首页">
            © {new Date().getFullYear()} {site.author.name}
            <span className="sr-only">，返回数字花园首页</span>
          </a>
          <a href={withBase('/subscribe/')}>
            <Rss className="size-3.5" aria-hidden="true" />
            订阅
          </a>
          <a href={site.author.github}>
            <GitHubIcon className="size-3.5" />
            GitHub
          </a>
        </div>
        <nav className="footer-sites" aria-label="站点导航">
          {sites.map(({ label, url }) =>
            url === site.url ? (
              <span aria-current="true" key={url}>
                {label}
              </span>
            ) : (
              <a href={url} key={url}>
                {label}
              </a>
            ),
          )}
        </nav>
      </div>
    </footer>
  );
}
