"use client";

import { Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { withBase } from "@/lib/url";

type Props = {
  title: string;
  description: string;
  path: string;
  absolute: string;
};

export function SubscribeFeed({ title, description, path, absolute }: Props) {
  const [enhanced, setEnhanced] = useState(false);
  const [message, setMessage] = useState("");
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEnhanced(true);
  }, []);

  return (
    <section data-subscription className="border-b border-border py-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-serif text-2xl font-semibold">{title}</h2>
        <a
          href={withBase(path)}
          className="text-action"
          aria-label={`打开 RSS，${title}`}
        >
          打开 RSS <span aria-hidden="true">↗</span>
        </a>
      </div>
      <p className="mb-4 text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          readOnly
          aria-label={`${title}的订阅地址`}
          value={absolute}
          ref={field}
          className="min-h-11 min-w-0 flex-[1_1_16rem] rounded-lg border border-control-border bg-card px-3 text-base"
        />
        <button
          hidden={!enhanced}
          type="button"
          aria-label={`复制地址，${title}`}
          className="min-h-11 cursor-pointer rounded-lg bg-muted px-4 text-sm font-medium hover:text-primary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(absolute);
              setMessage("订阅地址已复制。");
            } catch {
              field.current?.focus();
              field.current?.select();
              setMessage("地址已选中，可以手动复制。");
            }
          }}
        >
          <Copy className="mr-1 inline size-4" aria-hidden="true" /> 复制地址
        </button>
      </div>
      <p
        role="status"
        className={
          message ? "mt-2 text-sm text-primary" : "text-sm text-primary"
        }
      >
        {message}
      </p>
    </section>
  );
}
