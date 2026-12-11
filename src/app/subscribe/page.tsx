import { SectionHeading } from '@/components/section-heading';
import { SubscribeFeed } from '@/components/subscribe-feed';
import { getNoteSeries, getPublishedNotes } from '@/lib/content';
import { JsonLd, jsonLd, pageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/url';

export const metadata = pageMetadata({
  path: '/subscribe/',
  title: '订阅数字花园',
  description: '通过 RSS 订阅全部笔记，或只关注你喜欢的专栏。',
});

export default function SubscribePage() {
  const groups = getNoteSeries(getPublishedNotes());
  const feeds = [
    {
      title: '全部笔记',
      description: '每一篇新发表的笔记，包含所有专栏。',
      path: '/rss.xml',
    },
    ...groups.map((group) => ({
      title: group.data.title,
      description: group.data.description,
      path: `/notes/series/${group.id}/rss.xml`,
    })),
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-14 sm:px-8 sm:pt-20">
      <SectionHeading
        as="h1"
        title="订阅数字花园"
        description="把下面的地址添加到你的 RSS 阅读器，就能收到新笔记。"
      />
      <div className="mt-9 max-w-3xl border-t border-border">
        {feeds.map((feed) => (
          <SubscribeFeed
            key={feed.path}
            title={feed.title}
            description={feed.description}
            path={feed.path}
            absolute={absoluteUrl(feed.path)}
          />
        ))}
      </div>
      <JsonLd
        data={jsonLd({
          schemaType: 'WebPage',
          title: '订阅数字花园',
          description: '通过 RSS 订阅全部笔记，或只关注你喜欢的专栏。',
          path: '/subscribe/',
        })}
      />
    </div>
  );
}
