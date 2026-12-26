---
slug: protein-studio
title: { zh: Protein Studio, en: Protein Studio }
summary:
  zh: 当时想让 Agent 自动完成蛋白质设计。实际做起来，总在意想不到的地方卡住，效果不太理想。
  en: I wanted an agent to automate protein design. It kept getting stuck in unexpected places, and the results were disappointing.
focus: { zh: 以前的尝试, en: Looking back }
problem:
  zh: 当时想让 Agent 自动完成蛋白质设计。实际做起来，总在意想不到的地方卡住，效果不太理想。这里留下的是当时做的界面原型。图里的七组任务和时间都是示意。
  en: I wanted an agent to automate protein design. It kept getting stuck in unexpected places, and the results were disappointing. What follows is a look back at the interface prototype. The seven task groups and their timings are illustrative.
work:
  zh: 统一时间范围，按对象归并历史记录，并保留笔记的修订过程。
  en: A shared time window, grouped histories and a revision log for research notes.
outcome: { zh: 自动化经常卡住，效果不理想。, en: The automation often stalled and fell short of what I hoped for. }
role: { zh: 科研工具设计与开发, en: Research software }
date: "2026"
status: { zh: 原型回顾, en: A look back at the prototype }
stack: [TypeScript, React, Python, Horon]
featured: false
order: 3
illustration: fold
caseStudy: studio
shareImage: /social/protein-studio.png
links:
  - label: { zh: 查看公开仓库, en: Public repository }
    url: https://github.com/allenge007/protein-studio
chapters:
  - visual: timeline
    heading: { zh: 统一时间范围, en: A shared time window }
    body:
      zh: 进展图看的是最近一天，事件列表却显示一周的记录，很容易把旧事件当成今天的变化。我让两者共用一个时间范围。切换到最近 24 小时，图表和列表一起更新，网址也记下这个选择。
      en: A chart covering one day beside a week of events makes old activity look current. The chart and event log share a time window. Selecting the last 24 hours updates both views and saves the choice in the URL.
    caption: { zh: 七组任务在同一时间段里的最近一次更新，时间为示意。, en: The most recent update for each group in an illustrative 24-hour window. }
  - visual: group
    heading: { zh: 合并别名，保留来源, en: One record, several names }
    body:
      zh: 不同任务可能给同一个结果起不同的名字。我按内容归并记录，让总览只统计一次。打开详情，仍能查到它第一次和最近一次出现的时间，以及各个别名来自哪组任务。
      en: Different tasks may name the same result differently. I group matching records so the overview counts a result once. The detail view keeps its first and last appearance, every alias and the task each one came from.
    caption: { zh: 三个别名归入同一条历史记录。, en: Three aliases grouped into a single history. }
  - visual: review
    heading: { zh: 保留修订依据, en: Reviewing revisions }
    body:
      zh: 笔记里的结论会随着新记录改变。我把 Horon 的修订历史接进工作台，在审阅时把前后版本逐行对照。读者可以看到原来的判断、删掉的文字和后来补上的出处。
      en: Conclusions change as new records arrive. I connected Horon’s revision history to the workspace. A line-by-line comparison shows the original argument, what was removed and which source was added.
    caption: { zh: 一篇笔记的原稿和修订稿示意。, en: An earlier note and its revision. }
---
