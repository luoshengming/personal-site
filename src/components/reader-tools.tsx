"use client";

import { Share } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FontPicker } from "@/components/font-picker";
import { SaveNote } from "@/components/save-note";
import { withBase } from "@/lib/url";

type Props = { id: string; title: string };

export function ReaderTools({ id, title }: Props) {
  const [enhanced, setEnhanced] = useState(false);
  const [message, setMessage] = useState("");
  const [fallbackUrl, setFallbackUrl] = useState("");
  const [showFallback, setShowFallback] = useState(false);
  const fallback = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEnhanced(true);
  }, []);

  useEffect(() => {
    if (showFallback) {
      fallback.current?.focus();
      fallback.current?.select();
    }
  }, [showFallback]);

  const share = async () => {
    const url =
      document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ??
      window.location.href;
    setMessage("");
    setShowFallback(false);
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage("文章链接已复制。");
    } catch {
      setMessage("复制下方链接即可分享。");
      setFallbackUrl(url);
      setShowFallback(true);
    }
  };

  return (
    <div data-reader-tools data-pagefind-ignore hidden={!enhanced}>
      <fieldset className="tools" aria-label="阅读工具">
        <SaveNote id={id} title={title} />
        <FontPicker />
        <button type="button" onClick={share}>
          <Share aria-hidden="true" className="size-4" /> 分享
        </button>
        <a className="list-link text-action" href={withBase("/notes/#saved")}>
          查看清单
        </a>
      </fieldset>
      <p
        data-reader-message
        role="status"
        className="text-sm text-muted-foreground"
      >
        {message}
      </p>
      <input
        data-share-url
        hidden={!showFallback}
        readOnly
        aria-label="文章分享链接"
        className="my-2 w-full max-w-xl rounded-md border border-control-border bg-background p-2 text-sm"
        value={fallbackUrl}
        ref={fallback}
      />
    </div>
  );
}
