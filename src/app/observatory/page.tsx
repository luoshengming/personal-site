import { ArrowUpRight, CodeXml, Telescope } from 'lucide-react';
import { Fragment } from 'react';
import comparisons from '@/data/observatory.generated.json';
import { site } from '@/data/site';
import { JsonLd, jsonLd, pageMetadata } from '@/lib/seo';

const page = {
  title: '双站观测台',
  description: '对照 Astro 与 Next.js 实现同一座数字花园的方式，查看封面、目录和离线阅读的源码。',
  path: '/observatory/',
};
export const metadata = pageMetadata(page);

const editions = [
  { key: 'astro', label: 'Astro', domain: 'luoshengming.cn', repo: 'personal-site-astro' },
  { key: 'next', label: 'Next.js', domain: 'luoshengming.com', repo: 'personal-site' },
] as const;

export default function Observatory() {
  return (
    <div className="site-frame observatory" data-pagefind-ignore>
      <header className="observatory-banner">
        <div>
          <p className="observatory-label">
            <Telescope size={18} aria-hidden="true" />
            双站观测台
          </p>
          <h1>
            同一座花园，
            <br />
            两种写法。
          </h1>
          <p>一个域名用 Astro，另一个用 Next.js。选一处细节，看看同一种阅读体验是怎么做出来的。</p>
        </div>
        <div className="observatory-art" aria-hidden="true" />
      </header>
      <fieldset className="experiments">
        <legend className="sr-only">选择实现对照</legend>
        {comparisons.map((topic, i) => (
          <Fragment key={topic.label}>
            <label>
              <input type="radio" name="comparison" defaultChecked={i === 0} />
              <span>{topic.label}</span>
            </label>
            <section className="comparison">
              <h2>{topic.question}</h2>
              <p>{topic.intro}</p>
              <div className="editions">
                {editions.map(({ key, label, domain, repo }) => {
                  const example = topic[key];
                  return (
                    <article key={key}>
                      <a href={`https://${domain}/`} className="edition" rel="external">
                        {label}
                        <span>{domain}</span>
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                      <h3>{example.title}</h3>
                      <p>{example.text}</p>
                      <a
                        className="source-link"
                        href={`${site.author.github}/${repo}/blob/main/${example.path}`}
                      >
                        <CodeXml size={18} aria-hidden="true" />
                        <span>{example.name}</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    </article>
                  );
                })}
              </div>
            </section>
          </Fragment>
        ))}
      </fieldset>
      <JsonLd data={jsonLd({ ...page, schemaType: 'WebPage' })} />
    </div>
  );
}
