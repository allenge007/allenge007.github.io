import type { CollectionEntry } from 'astro:content';
import type { Locale, LocalizedText } from '../../site.config';

type Study = { topic: LocalizedText; question: LocalizedText; summary: LocalizedText };

export const studies: Record<string, Study> = {
  'geosketch-cot': {
    topic: { zh: '多模态推理', en: 'Visual reasoning' },
    question: {
      zh: '多画一条辅助线，AI 就能解对题吗？',
      en: 'Can one extra line help AI solve a geometry problem?',
    },
    summary: {
      zh: '我们把几何作图拆成一系列可以验证的动作。在这道梯形题里，先在射线上截取一段与 CD 等长的线段，再检查辅助线的位置是否满足题设。',
      en: 'We broke geometry constructions into verifiable steps. This example copies a length onto a ray, then checks the position of the new point.',
    },
  },
  foodflow: {
    topic: { zh: '推荐与调度', en: 'Dispatch systems' },
    question: {
      zh: '午餐高峰，顺路多接一单会更快吗？',
      en: 'Is picking up another order on the way any faster?',
    },
    summary: {
      zh: '在同一组午高峰模拟订单上，我们固定推荐策略，比较三种派单方式。骑手数量从 30 人增加到 120 人后，沿途插单的时间优势消失了。',
      en: 'We compared three dispatch strategies under the same lunch rush simulation. Increasing the pool from 30 to 120 couriers eliminated the time advantage of adding a nearby stop.',
    },
  },
  idagent: {
    topic: { zh: '科研智能体', en: 'Research agents' },
    question: { zh: '有了研究想法，去哪里找合适的数据？', en: 'Which dataset fits a new research idea?' },
    summary: {
      zh: '我们从 64,252 篇论文里整理出研究想法和数据集的对应关系。试着改变评判标准，观察检索结果的排名如何反映在分数上。',
      en: 'We mapped ideas to datasets in 64,252 papers. See how accepting a related dataset changes the retrieval score across three evaluation splits.',
    },
  },
};

// In the display typography, keep the project name together and move a
// descriptive subtitle up to the smaller line. Full titles stay in the archive.
export function projectHeading(data: CollectionEntry<'projects'>['data'], locale: Locale) {
  const title = data.title[locale];
  const parts = title.match(/^([^:：]+?)(?:：|:\s+)\s*(.+)$/u);
  return {
    name: parts?.[1].trim() ?? title,
    label: data.focus?.[locale] ?? parts?.[2] ?? data.role[locale],
  };
}

export function orderProjects(projects: CollectionEntry<'projects'>[]) {
  const priority = Object.keys(studies);
  const rank = (slug: string) => (priority.includes(slug) ? priority.indexOf(slug) : priority.length);
  return [...projects].sort(
    (a, b) =>
      Number(b.data.featured) - Number(a.data.featured) ||
      a.data.order - b.data.order ||
      rank(a.data.slug) - rank(b.data.slug) ||
      b.data.date.localeCompare(a.data.date) ||
      a.data.slug.localeCompare(b.data.slug),
  );
}
