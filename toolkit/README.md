# toolkit

站点自带的构建工具。Node ≥ 26.14 直接运行 TypeScript，无构建步骤；目录随站点一起导出到公开仓库，自包含、不引用外部工作区。

| 文件                | 用途                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| `prepare-assets.ts` | 从 `src/assets/covers/*.webp` 生成 `public/media/covers/` 响应式变体与 `public/media/og/` 分享图 |
| `build-sw.ts`       | 用 esbuild 打包 `sw-src.js`，再由 Workbox 注入预缓存清单输出 `out/sw.js`                         |
| `serve-out.ts`      | 本地静态预览 `out/`（`pnpm start`，`--port <n>` 覆盖默认端口 3100）                              |
| `sw-src.js`         | Service Worker 浏览器源码，供 `build-sw.ts` 打包使用，不是 Node 命令                             |

命令入口在站点 `package.json`：`pnpm dev` / `pnpm build` / `pnpm start`。
