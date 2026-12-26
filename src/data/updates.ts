import type { LocalizedText } from '../../site.config';

// Hand-picked entries, newest first. Dates refer to the note or public change.
// Keep this static so the homepage never needs a GitHub token or live API.
type Update = { date: string; text: LocalizedText; href: string };
const additions = import.meta.glob<Update>('./progress/*.json', { eager: true, import: 'default' });

export const updates: Update[] = [
  ...Object.values(additions),
  {
    date: '2026-12-14',
    text: {
      zh: '写了一篇关于 AI 助手如何共用记忆和笔记的文章。',
      en: 'Wrote about sharing memory and a knowledge base across my AI assistants.',
    },
    href: '/projects/ai-infra/',
  },
  {
    date: '2026-12-14',
    text: {
      zh: '博客迁到 Astro，文章和课程笔记可以一起搜了。',
      en: 'Moved the blog to Astro. Posts and course notes now share a search index.',
    },
    href: 'https://github.com/allenge007/allenge007.github.io/pull/2',
  },
  {
    date: '2026-12-09',
    text: {
      zh: '精简了 Protein Studio 的界面代码，拆分了测试。',
      en: 'Trimmed the Protein Studio interface code and split up its test suite.',
    },
    href: 'https://github.com/allenge007/protein-studio/commit/d3cab0be70a7da576eeb6f22b5d7a14fa47fb0a3',
  },
  {
    date: '2026-10-11',
    text: {
      zh: '用模拟订单做了 Harbor，复制链接就能分享筛选结果和页码。',
      en: 'Built Harbor, a demo that keeps filters and pagination for sample orders in a shareable URL.',
    },
    href: 'https://github.com/allenge007/hermes-delivery-demo',
  },
  {
    date: '2026-05-21',
    text: {
      zh: '整理了芯片布局实验，逐步对照标准单元的位置和连线长度。',
      en: 'Documented changes in standard-cell placement and wire length at each stage of a VLSI experiment.',
    },
    href: 'https://github.com/allenge007/vlsi-placement-optimizer',
  },
].sort((a, b) => b.date.localeCompare(a.date));
