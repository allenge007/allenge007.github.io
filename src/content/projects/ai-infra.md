---
slug: ai-infra
title: { zh: AI Infra, en: AI Infra }
summary:
  zh: 换一个 AI 助手，能从上次停下的地方继续吗？我把常用的助手接入同一套服务，让它们共用项目记忆、笔记和算力。
  en: Switching AI assistants meant explaining my project all over again. Now they share memory, notes and compute services, so one can pick up where another left off.
focus: { zh: 个人 AI 基础设施, en: Personal AI infrastructure }
introduction:
  zh: 比如，显存还有空余，任务却在排队。助手可以通过 Memory Hub 里的 Horon 找回上次的排查记录，去 Hefu 读原文，再向 Compute Hub 核对当前的资源。
  en: Why is a job waiting when GPU memory is free? Horon in Memory Hub can recall a similar case. Hefu has the original note, and Compute Hub shows current capacity.
problem:
  zh: 我希望换一个 AI 助手之后，仍然能查到上次做决定的理由。为此，我搭建了三项服务。Memory Hub 找回相关经验，Hefu 保存原始笔记，Compute Hub 提供当前的算力状态。
  en: I wanted to switch assistants and still find the reasoning behind earlier decisions. I connected three services. Memory Hub recalls relevant experience, Hefu holds the original notes and Compute Hub reports the state of computing resources.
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
order: 2
illustration: network
caseStudy: infra
shareImage: /social/ai-infra.png
links:
  - label: { zh: Horon 开源项目, en: Horon upstream }
    url: https://github.com/Dataojitori/horon
chapters:
  - visual: recall
    heading: { zh: 用遇到的问题找回经验, en: Finding a note by its symptoms }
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
