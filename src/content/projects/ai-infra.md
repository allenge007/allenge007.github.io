---
slug: ai-infra
title: { zh: AI Infra, en: AI Infra }
summary:
  zh: 以前我把项目资料都放在 Codex 里。后来想换个模型试试，打开 Antigravity，刚跟 Codex 讲过的事又得从头讲一遍。
  en: I used to keep all my project notes in Codex. Then I opened Antigravity to try a different model and had to explain the whole project all over again.
focus: { zh: 项目笔记, en: Project notes }
introduction:
  zh: 我就把项目笔记单独存了起来。换了工具，新的助手也能翻到原文。我还希望它记得我习惯怎么做，尤其是哪些办法已经试过，为什么没走通。
  en: I keep my notes separately now, so a new assistant can look them up. I’d like it to remember how I work, too. Especially what I’ve already tried and why it didn’t work.
readLabel: { zh: 换个助手，哪些事能接着做, en: What carries over when I switch tools }
problem:
  zh: 从 Codex 换到 Antigravity，我又得从头讲一遍项目。我把笔记存成 Markdown 文件，放在本机的 Hefu 里。平时可以直接打开改。Memory Hub 里只留一条简短的记录，写明碰到什么情况该翻这篇笔记，再附上原文的链接。
  en: Moving from Codex to Antigravity meant explaining my project all over again. Now I keep Markdown files in Hefu on my computer. I can edit them directly. A short entry in Memory Hub says when to read each note and links to the original.
work:
  zh: 经验按使用情境建立索引，笔记独立保存为 Markdown，资源状态按需查询。
  en: Contextual cues index past experience, Markdown holds the evidence, and resource state is checked on demand.
outcome:
  zh: 在一次任务排队排查中，监控仍显示空闲显存，但并发名额已经用完。我把这个现象写进记忆，把当时的排查依据留在知识库。
  en: In one investigation, jobs were waiting despite available GPU memory. All concurrency slots were in use. I kept the symptom in memory and the supporting evidence in the knowledge base.
date: "2026"
role: { zh: 个人基础设施设计与开发, en: Personal infrastructure }
status: { zh: 日常使用中, en: In daily use }
stack: [Horon, Hefu, Python, Rust, SQLite, Markdown, MCP]
featured: true
order: 1
illustration: network
caseStudy: infra
shareImage: /social/ai-infra.png
links:
  - label: { zh: Horon 开源项目, en: Horon upstream }
    url: https://github.com/Dataojitori/horon
chapters:
  - visual: recall
    heading: { zh: 用遇到的问题找回经验, en: Finding a note by describing the problem }
    body:
      zh: 我在 Memory Hub 里用 Horon 管理短记忆。写下一条结论时，我还会写明“遇到什么情况该想起它”。以后只要描述当下的现象，就有机会找到相关条目，不必记住原来的文件名。
      en: I use Horon in Memory Hub to store brief notes. Each one includes a description of when it would be useful. That lets an assistant search by the problem at hand, even if I have forgotten the filename.
    caption: { zh: 以任务排队为例，相关记忆围绕当前问题展开。, en: Related memories for a queued job. }
  - visual: reading
    heading: { zh: 从记忆追溯到原文, en: From a cue to its source }
    body:
      zh: 短记忆只保留结论和文档指针。Hefu 用 Markdown 保存背景、证据与取舍，支持全文检索和双向链接。换一套检索工具，文档仍然可以直接阅读和编辑。
      en: A memory holds a brief conclusion and a link. Hefu keeps the context, evidence and trade-offs in Markdown, with full-text search and links between notes. The files remain readable and editable when the search tool changes.
    caption: { zh: 实线指向原文，虚线表示共读关系。, en: Solid lines lead to sources. Dotted lines represent co-reading. }
  - visual: compute
    heading: { zh: 重新核对眼下的资源, en: Checking what is available now }
    body:
      zh: Compute Hub 统一管理任务队列和资源租约。调度时同时检查运行环境、设备健康、剩余容量和并发限制。旧笔记可以提示排查方向，资源是否可用仍以当前状态为准。
      en: Compute Hub manages queues and resource leases. Scheduling accounts for the runtime environment, device health, capacity and concurrency limits. Old notes guide investigation while current state determines availability.
    caption: { zh: 资源池与可用名额示意。, en: An illustrative resource pool and available slot. }
---
