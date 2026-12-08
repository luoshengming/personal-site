import { rm } from "node:fs/promises";
import { build } from "esbuild";
import { injectManifest } from "workbox-build";

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "")
  .trim()
  .replace(/\/+$/, "");
const prefix = basePath ? `${basePath}/` : "/";
const bundle = "scripts/.sw-bundle.js";

try {
  await build({
    entryPoints: ["scripts/sw-src.js"],
    bundle: true,
    format: "iife",
    platform: "browser",
    target: ["es2020"],
    outfile: bundle,
    logLevel: "silent",
  });

  const { count, size, warnings } = await injectManifest({
    globDirectory: "out",
    globPatterns: [
      "**/*.{js,css,html,svg,png,webp,woff2,xml,webmanifest,txt}",
      "pagefind/**/*",
    ],
    globIgnores: [
      "pagefind/*-ui.*",
      "pagefind/pagefind-highlight.js",
      "media/covers/*.webp",
      "sw.js",
    ],
    modifyURLPrefix: { "": prefix },
    swSrc: bundle,
    swDest: "out/sw.js",
    maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
  });

  for (const warning of warnings) console.warn(warning);
  console.log(
    `service worker precaches ${count} files (${(size / 1024).toFixed(0)} KiB)`,
  );
} finally {
  await rm(bundle, { force: true });
}
