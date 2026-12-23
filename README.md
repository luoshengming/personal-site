# luoshengming.com

luoshengming 的数字花园在 `.com` 域名的 Next.js 版本，与 Astro 版 [luoshengming.cn](https://luoshengming.cn) 保持同一套内容、视觉与交互契约。目标是长期维护、持续跟进最新前端技术，并与 AI 协作开发。

- 正式域名：https://luoshengming.com
- GitHub Pages 项目地址：https://luoshengming.github.io/personal-site/ （已绑定自定义域名，会重定向到正式域名）

## 技术栈

| 层     | 选型                                           |
| ------ | ---------------------------------------------- |
| 框架   | Next.js（App Router、Turbopack、静态导出）     |
| UI     | React（Server Components + Client Components） |
| 语言   | TypeScript（strict）                           |
| 样式   | Tailwind CSS 4，设计 token 由生成流程产出      |
| 内容   | 本地 Markdown/MDX、VFile / vfile-matter、Zod   |
| 搜索   | Pagefind（构建后索引 `out/`）                  |
| 离线   | Workbox 生成的 Service Worker                  |
| 测试   | Vitest + Testing Library、Playwright + axe     |
| 规范   | Biome                                          |
| 包管理 | pnpm                                           |

> 版本以 `package.json` 为准。

## 本地开发

要求 Node.js >= 26.14.0。项目固定使用 pnpm 12（`packageManager` 为 12.26.0）；Node 25 起不再随附 Corepack，不要依赖 `corepack pnpm`。

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # 生成图片变体、静态导出到 out/、Pagefind 索引、Service Worker
pnpm start      # 预览 out/ 静态产物
pnpm typecheck
pnpm lint
pnpm format
pnpm test
pnpm test:e2e
pnpm knip
```

如果本机 pnpm 不是 12，用 `npx --yes pnpm@12.26.0` 执行同一组命令：

```bash
npx --yes pnpm@12.26.0 install
npx --yes pnpm@12.26.0 dev
```

## 目录结构

```text
src/
  app/                     # 路由、布局、元数据、RSS、robots、sitemap、manifest；globals.css、tokens.generated.css
  assets/                  # 封面源图与本地字体
  content/                 # 笔记、项目、专栏（Markdown/MDX/JSON）
  components/              # 站点组件与客户端交互
  data/site.ts             # 站点文案、导航与作者信息
  lib/content.ts           # 内容读取、草稿过滤、排序与专栏
  lib/seo.tsx              # 每页 Metadata 与 JSON-LD
  lib/url.ts               # base path、canonical 与绝对地址
  lib/rehype-tabbable-pre.mjs # MDX 编译期给代码块写入 tabIndex（宽代码块键盘滚动）
  mdx-components.tsx       # MDX 全局组件扩展（当前无覆盖）
public/.nojekyll           # 关闭 GitHub Pages 的 Jekyll 处理
public/CNAME               # 自定义域名 luoshengming.com
toolkit/                   # 图片变体、Service Worker、静态预览（Node 直接运行 TS）
e2e/                       # Playwright + axe
```

改站点文案与导航编辑 `src/data/site.ts`；发新笔记把 Markdown/MDX 放进 `src/content/notes/`。

## 部署

push 到 `main` 后，`.github/workflows/deploy.yml` 会：

1. 用 pnpm 安装依赖
2. 通过 `actions/configure-pages` 读取当前 Pages 的 `base_path`
3. 执行 `pnpm build` 生成 `out/`
4. 上传并部署到 GitHub Pages

Pages 已启用，Source 为 **GitHub Actions**。Pull Request 会触发 `.github/workflows/ci.yml`，依次运行 lint、类型检查和构建，作为合并前的门禁。

### 自定义域名

正式域名 `luoshengming.com` 已绑定到本仓库：

- `public/CNAME` 内容为 `luoshengming.com`。
- Pages 证书同时覆盖 `luoshengming.com` 与 `www.luoshengming.com`。
- `www` 与 HTTP 请求都会 301 到 HTTPS 正式域名。
- `actions/configure-pages` 会自动返回空的 `base_path`，构建产物按根路径输出。

如需更换域名，修改 `public/CNAME`、Pages 设置与 DNS 后重新部署即可。

## 静态导出约束

本项目是纯静态站点（`output: "export"`），不支持 API Routes、Server Actions、middleware、ISR 或按请求渲染。动态路由全部使用 `generateStaticParams` 与 `dynamicParams = false`。`next/image` 不依赖图片优化服务：封面在构建期生成响应式变体与分享图。

## 内容与设计

- 首页地图随外观切换日夜。最近更新按修订或发表时间排列，项目详情从笔记的 `project` 引用生成「项目手记」。
- 打开 `/observatory/` 可以对照两站的封面、目录和离线阅读实现。文章页的「在另一站阅读本文」指向相同路径的公开版本。
- 读到笔记第二个目录项后，本机会记住最近阅读的章节。可从首页续读或清除位置，两个域名分别保存。
- 设计 token 由生成流程产出，不要手改 `src/app/tokens.generated.css`。
- 颜色、字体、阅读版式与无 JavaScript 兜底在 `src/app/globals.css`。
- 详细协作约定见 [AGENTS.md](./AGENTS.md)。
