---
title: 'Luo Lab'
description: 'luoshengming.com.cn 的实验工作台：小工具、交互实验和开发资源。'
date: 2026-12-12
tags: ['SvelteKit', 'Svelte', 'TypeScript']
status: '持续迭代'
href: 'https://luoshengming.com.cn'
repo: 'https://github.com/luoshengming/luoshengming-lab'
order: 2
---

这是三个个人站点里的实验工作台，用来放那些不适合放进数字花园正文的东西：随手能用的小工具、可以玩的交互实验，以及常用开发资源。

## 目标

- JSON、正则、时间戳、编解码、配色等浏览器内直接使用的小工具
- 光轨、粒子流场、渐变、线框地形这类可交互的视觉实验
- 资源导航与项目目录，支持本地收藏和搜索
- 作为第三套前端技术栈的长期试验田

## 技术选择

站点使用 SvelteKit 3（adapter-static、prerender）、Svelte 5 runes、Vite 8 和 Tailwind CSS 4，纯静态导出并部署到 GitHub Pages。所有工具在浏览器本地运行，不依赖服务端。
