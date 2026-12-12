export const site = {
  name: 'luoshengming',
  title: 'luoshengming 的数字花园 · 构建与阅读手记',
  description: 'luoshengming 的个人博客。建站笔记、读书摘记和正在做的项目。',
  url: 'https://luoshengming.com',
  locale: 'zh-CN',
  author: {
    name: 'luoshengming',
    github: 'https://github.com/luoshengming',
    site: 'https://luoshengming.cn',
    lab: 'https://luoshengming.com.cn',
  },
  nav: [
    { label: '笔记', href: '/notes/' },
    { label: '项目', href: '/projects/' },
    { label: '观测台', href: '/observatory/' },
    { label: '关于', href: '/#about' },
  ],
  about: {
    title: '关于我',
    lead: '写代码，也写字。相信复利，喜欢把复杂的事情做简单。',
    paragraphs: [
      '我是 luoshengming，一名开发者。这个博客用 Next.js 写，我还维护着一个 Astro 版本；两个站的代码都是公开的。这里是我在互联网上的一块自留地，用来存放正在做的项目、正在读的东西，以及还没想清楚的念头。',
      '我关心的是：好的产品如何从一行行代码里长出来，人如何与 AI 一起把想法更快地变成现实，以及怎样在快速变化的技术里保持长期主义。',
    ],
    principles: [
      {
        title: '保持好奇',
        description: '对新技术保持敏感，对旧问题保持耐心。',
      },
      {
        title: '持续构建',
        description: '比起讨论，更相信亲手做出来的东西。',
      },
      {
        title: '长期主义',
        description: '做有时间复利的事，允许答案慢慢出现。',
      },
    ],
  },
  seo: {
    image: '/og.png',
    themeColor: { light: '#fcfbf9', dark: '#0a0d09' },
  },
} as const;
