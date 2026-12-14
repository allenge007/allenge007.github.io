---
slug: protein-studio
title: { zh: Protein Studio, en: Protein Studio }
summary:
  zh: 做蛋白质研究时，我要同时跟进七组任务。每天打开电脑，我最想知道的是，过去 24 小时里，哪一组有了新进展？
  en: I track seven groups of tasks in my protein research. Each morning I want to know which made progress in the last 24 hours.
focus: { zh: 科研工作台, en: Research workspace }
introduction:
  zh: 我做了一个工作台，把七组任务放在同一条时间轴上。沿着曲线往回看，能找到当时的记录，读到我写下的判断，以及后来修改它的理由。
  en: My workspace puts all seven on one timeline. I can follow a curve back to the records, my original notes and the reasons I changed my mind.
problem:
  zh: 在一项蛋白质研究中，我需要同时跟踪七组任务。每天打开工作台，我最先想知道哪里有了进展，然后才去看具体记录和当时写下的判断。
  en: I follow seven groups of tasks in a protein research project. When I open the workspace, I want to see what has changed since yesterday, then check the records and notes behind it.
work:
  zh: 统一时间范围，按对象归并历史记录，并保留笔记的修订过程。
  en: A shared time window, grouped histories and a revision log for research notes.
outcome:
  zh: 我把进展图、事件列表和审阅意见放在了一起。从总览进入一条记录，再退回列表，时间范围仍然保留。
  en: The overview, event log and review history are linked. The selected time window survives a trip into the details and back.
role: { zh: 科研工具设计与开发, en: Research software }
date: "2026"
status: { zh: 持续开发, en: In development }
stack: [TypeScript, React, Python, Horon]
featured: true
order: 1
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
    caption: { zh: 同一条笔记的两次修订示意。, en: An example revision to a note. }
---
