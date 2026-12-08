"use client";

import { useEffect } from "react";
import { site } from "@/data/site";

const labels = {
  dark: "切换到浅色模式",
  light: "切换到深色模式",
};

export function ThemeToggle() {
  useEffect(() => {
    const root = document.documentElement;
    const toggle = document.querySelector<HTMLButtonElement>(
      "[data-theme-toggle]",
    );
    const system = window.matchMedia("(prefers-color-scheme: dark)");

    function storedTheme(): "dark" | "light" | null {
      try {
        const value = localStorage.getItem("theme");
        return value === "dark" || value === "light" ? value : null;
      } catch {
        return null;
      }
    }

    function applyTheme(dark: boolean, persist: boolean) {
      root.classList.toggle("dark", dark);
      root.style.colorScheme = dark ? "dark" : "light";
      root.dataset.theme = dark ? "dark" : "light";
      const browserTheme = document.querySelector<HTMLMetaElement>(
        'meta[name="theme-color"]',
      );
      if (browserTheme) {
        browserTheme.content = dark
          ? site.seo.themeColor.dark
          : site.seo.themeColor.light;
      }

      if (toggle) {
        const label = dark ? labels.dark : labels.light;
        toggle.setAttribute("aria-label", label);
        toggle.setAttribute("title", label);
      }

      if (persist) {
        try {
          localStorage.setItem("theme", dark ? "dark" : "light");
        } catch {
          // Storage can be unavailable in private modes; the session still works.
        }
      }
    }

    const onClick = () => {
      applyTheme(!root.classList.contains("dark"), true);
    };

    const onSystemChange = (event: MediaQueryListEvent) => {
      // An explicit choice wins; unknown or unavailable storage follows the system.
      if (!storedTheme()) {
        applyTheme(event.matches, false);
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== "theme") return;
      const stored = storedTheme();
      applyTheme(stored ? stored === "dark" : system.matches, false);
    };

    toggle?.addEventListener("click", onClick);
    system.addEventListener("change", onSystemChange);
    window.addEventListener("storage", onStorage);
    applyTheme(root.classList.contains("dark"), false);
    return () => {
      toggle?.removeEventListener("click", onClick);
      system.removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return (
    <button
      type="button"
      data-theme-toggle
      className="size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      aria-label="切换主题"
      title="切换主题"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4 dark:hidden"
        aria-hidden="true"
      >
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="hidden size-4 dark:block"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    </button>
  );
}
