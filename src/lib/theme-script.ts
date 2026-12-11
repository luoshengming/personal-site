import { site } from '@/data/site';

const themeScript = `(() => {
  const root = document.documentElement;
  root.classList.add("js");
  let stored = null;
  try {
    stored = localStorage.getItem("theme");
  } catch {
    /* Storage is optional. */
  }
  const known = stored === "dark" || stored === "light";
  const dark = known
    ? stored === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
  root.dataset.theme = dark ? "dark" : "light";
  let browserTheme = document.querySelector('meta[name="theme-color"]');
  if (!browserTheme) {
    browserTheme = document.createElement("meta");
    browserTheme.name = "theme-color";
    document.head.appendChild(browserTheme);
  }
  browserTheme.content = dark ? "${site.seo.themeColor.dark}" : "${site.seo.themeColor.light}";
})();`;

export default themeScript;
