import { ArrowRight, Search } from "lucide-react";
import type { Metadata } from "next";
import { site } from "@/data/site";
import { JsonLd, jsonLd } from "@/lib/seo";
import { withBase } from "@/lib/url";

export const metadata: Metadata = {
  title: "找不到这页 · luoshengming",
  alternates: {
    types: {
      "application/rss+xml": [{ url: "/rss.xml", title: "luoshengming · RSS" }],
    },
  },
  description: "页面不存在。可以按标题或正文搜索，也可以浏览笔记档案。",
  openGraph: {
    type: "website",
    locale: site.locale.replace("-", "_"),
    siteName: site.name,
    title: "找不到这页 · luoshengming",
    description: "页面不存在。可以按标题或正文搜索，也可以浏览笔记档案。",
    url: "/404.html",
    images: [
      {
        url: site.seo.image,
        width: 1200,
        height: 630,
        alt: "找不到这页",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "找不到这页 · luoshengming",
    description: "页面不存在。可以按标题或正文搜索，也可以浏览笔记档案。",
    images: [{ url: site.seo.image, alt: "找不到这页" }],
  },
};

export default function NotFound() {
  return (
    <>
      <section className="mx-auto flex min-h-[60vh] w-full max-w-6xl flex-col items-start justify-center px-5 py-20 sm:px-8">
        <p className="font-mono text-sm text-muted-foreground">404</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
          找不到这页
        </h1>
        <p className="mt-4 leading-7 text-muted-foreground">
          如果记得文章里的几个字，可以用它们搜索正文。
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          <a
            href={withBase("/search/")}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"
          >
            <Search aria-hidden="true" className="size-4" /> 搜索数字花园
          </a>
          <a href={withBase("/notes/")} className="text-action">
            浏览笔记 <ArrowRight aria-hidden="true" className="size-4" />
          </a>
        </div>
      </section>
      <JsonLd
        data={jsonLd({
          schemaType: "WebPage",
          title: "找不到这页",
          description: "页面不存在。可以按标题或正文搜索，也可以浏览笔记档案。",
          path: "/404.html",
        })}
      />
    </>
  );
}
