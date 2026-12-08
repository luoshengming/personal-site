import { JsonLd, jsonLd, pageMetadata } from "@/lib/seo";
import { absoluteUrl, topicDirectory, withBase } from "@/lib/url";

export const metadata = pageMetadata({
  path: "/tags/",
  title: "主题",
  description: "数字花园的主题目录，跳转到搜索页浏览全部主题。",
  noindex: true,
});

export default function LegacyTopicsPage() {
  const target = withBase(topicDirectory);
  return (
    <>
      <meta httpEquiv="refresh" content={`0;url=${target}`} />
      <link rel="canonical" href={absoluteUrl(topicDirectory)} />
      <section className="mx-auto flex min-h-[40vh] w-full max-w-6xl flex-col items-start justify-center px-5 py-20 sm:px-8">
        <h1 className="font-serif text-3xl font-semibold tracking-tight">
          主题目录已迁移
        </h1>
        <p className="mt-3 leading-7 text-muted-foreground">
          全部主题现在和搜索结果放在一起。
        </p>
        <a className="text-action mt-4" href={target}>
          前往搜索页浏览主题
        </a>
      </section>
      <JsonLd
        data={jsonLd({
          schemaType: "CollectionPage",
          title: "主题",
          description: "数字花园的主题目录，跳转到搜索页浏览全部主题。",
          path: "/tags/",
        })}
      />
    </>
  );
}
