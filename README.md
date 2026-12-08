# luoshengming.com

> 本仓库是私有工作区的发布快照；改动在上游完成，随发布提交带出。

luoshengming 的个人网站。目标是长期维护、持续跟进最新前端技术，并与 AI 协作开发。

- 正式域名：https://luoshengming.com
- GitHub Pages 项目地址：https://luoshengming.github.io/personal-site/ （已绑定自定义域名，会重定向到正式域名）

## 技术栈

| 层     | 选型                                             | 版本    |
| ------ | ------------------------------------------------ | ------- |
| 框架   | Next.js（App Router、React Compiler、Turbopack） | 16.5.1  |
| UI     | React                                            | 19.3.1  |
| 语言   | TypeScript                                       | 7.0.2   |
| 样式   | Tailwind CSS 4                                   | 4.3.5   |
| 组件   | shadcn/ui（`base-nova`，Base UI）                | 4.24.1  |
| 动画   | Motion for React                                 | 15.0.1  |
| 图标   | Lucide React                                     | 1.88.0  |
| 主题   | next-themes                                      | 0.4.6   |
| 数据   | TanStack Query                                   | 5.108.6 |
| 校验   | Zod                                              | 4.6.7   |
| 测试   | MSW                                              | 3.0.10  |
| 字体   | Geist（`geist` npm 包，自托管）                  | 1.9.2   |
| 规范   | Biome                                            | 2.6.10  |
| 包管理 | pnpm                                             | 12.26.0 |

> 依赖（含 TypeScript 7）全部使用当前 latest，并已通过 lint、typecheck 与静态导出构建。pnpm 12 默认会对发布不足 24 小时的包做供应链延迟校验；为立即使用最新版本，`pnpm-workspace.yaml` 设置了 `minimumReleaseAge: 0`。若更看重供应链防护，可去掉该配置并继续使用 pnpm 10。

## 本地开发

项目固定使用 pnpm 12。如果本机全局 pnpm 不是 12，用 `npx --yes pnpm@12.26.0` 调用（Node 25 起不再随附 Corepack，不要依赖 `corepack pnpm`）：

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # 静态导出到 out/
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e
pnpm knip
```

要求 Node.js >= 26.14.0（开发机为 Node 26）。

## 目录结构

```text
src/
  app/                     # 路由、布局、元数据、robots、sitemap、icon
  components/
    sections/              # 首页各区块（Hero / Work / GitHub / About / Closing）
    ui/                    # shadcn/ui 组件
    command-palette.tsx    # 命令面板入口（懒加载）
    command-palette-dialog.tsx # cmdk + Base UI Dialog
    query-provider.tsx     # TanStack Query Provider
    site-header.tsx        # 顶部导航
    site-footer.tsx        # 页脚
    reveal.tsx             # Motion 滚动入场动画
  config/site.ts           # 站点全部文案与数据
  lib/github.ts            # GitHub API + Zod schema
  lib/utils.ts             # cn 工具
  mocks/                   # MSW handlers / server
  e2e/                     # Playwright + axe
public/.nojekyll           # 关闭 GitHub Pages 的 Jekyll 处理
public/CNAME               # 自定义域名 luoshengming.com
.github/workflows/         # GitHub Pages 部署与 PR 校验工作流
```

改内容只需要编辑 `src/config/site.ts`。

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

旧站保留在 https://luoshengming.github.io/navigation/ （`navigation` 仓库），不再占用自定义域名。如需更换域名，修改 `public/CNAME`、Pages 设置与 DNS 后重新部署即可。

## 静态导出约束

本项目是纯静态站点（`output: "export"`），不支持 API Routes、Server Actions、middleware、ISR 或按请求渲染。`next/image` 已关闭优化服务。需要后端能力时，可接 Cloudflare Workers 等外部服务，或迁移到 Vercel。

## 内容与设计

- 颜色和字体系统在 `src/app/globals.css`。
- 首页区块在 `src/components/sections/`。
- 新增 shadcn 组件：`pnpm dlx shadcn@latest add <component>`。
- 详细协作约定见 [AGENTS.md](./AGENTS.md)。
