---
slug: geosketch-cot
title:
  zh: GeoSketch-CoT：可执行几何草稿
  en: "GeoSketch-CoT: Executable Geometry Scratchpads"
summary:
  zh: 这是一次课程作业。我们想看看给几何题补上辅助线，模型能不能多做对几道，最后没能证明加上草图能稳定提高正确率。
  en: For a class project, we asked whether adding construction lines would help a model solve more geometry problems. We couldn’t show a consistent improvement in accuracy.
problem:
  zh: 多模态模型会漏看图中关系，也会提出几何上不成立的辅助线；更麻烦的是，准确率提升往往无法说明究竟来自新图、更多推理 token，还是更严格的输出格式。
  en: Multimodal models may miss diagram relations or invent invalid constructions, while apparent gains can be confounded by extra reasoning tokens and output formatting.
work:
  zh: 我们实现 Graph Schema v2、受约束作图 DSL、事务式执行器、几何 verifier、SVG/PNG 渲染器和三栏研究工作台，并在 Geometry3K 与 GeoLaux 上设计匹配文字、真实视觉和反事实视觉对照。
  en: We built Graph Schema v2, a constrained drawing DSL, transactional execution, geometric verification, SVG/PNG rendering, and a research workbench with matched-text and counterfactual controls.
outcome:
  zh: 两阶段答题还改了输出格式和推理预算，不能把分数的变化归功于草图。
  en: The two passes also changed the response format and reasoning budget, so we couldn’t isolate the effect of the sketch.
date: "2026"
role:
  zh: 几何作图与实验
  en: Geometry tools and evaluation
status:
  zh: 课程作业
  en: Class project
stack: [Python, FastAPI, Next.js, React, SVG, SQLite, pytest, Multimodal LLM]
metrics:
  - value: "238 / 601"
    label: { zh: 能处理的 Geometry3K 题目, en: Geometry3K problems supported }
  - value: "85 / 92"
    label: { zh: Flash 两阶段确认集答对题数, en: correct answers on the Flash two-pass confirmation set }
  - value: "15.34 s"
    label: { zh: Flash 确认集中位延迟, en: median latency on that set }
featured: false
image: /project-media/geosketch/construction-examples.png
imageAlt:
  zh: GeoSketch 中通过几何约束验证的辅助构造
  en: Auxiliary constructions accepted by GeoSketch's geometric verifier
---

<span id="问题不是能不能画线而是这条线是否提供新证据" aria-hidden="true"></span>

## 辅助线画对了，解题就更容易吗？

我们开始 GeoSketch-CoT 时，并不满足于让模型在图片上多画几条线。真正困难的问题有两个：模型提出的构造是否在几何上成立，以及新生成的视觉状态是否真的为解题提供了额外证据。

因此，我们把辅助作图从一张不可追踪的中间图片，拆成图结构、动作程序、事务执行、约束验证和渲染结果。每一步都有输入、输出与失败原因；只有动作完整执行且关系验证通过，新的 SVG/PNG 才会进入下一轮模型推理。

<figure>
  <img src="/project-media/geosketch/trapezoid-scratchpad.png" alt="梯形题的辅助作图" loading="lazy">
  <figcaption>梯形题中，在射线 BG 上取 H，使 BH = CD，再连接 DH。画图前先检查 H 的位置和线段长度。</figcaption>
</figure>

## 从 Geometry Graph 到可执行作图 DSL

Graph Schema v2 用无歧义的数组端点表达点、线段、直线、射线、目标、来源与置信度。验证器当前覆盖平行、垂直、等长、中点、交点、垂足、共线和点在线/线段/射线等关系；距离容差会随图尺度变化，角度则使用归一化残差。

围绕这套图结构，我们实现了 12 类受约束动作，包括绘制线/线段/射线、高亮与关系标记，以及中点、交点、垂足、平行线、垂线和“沿射线复制长度”等构造。动作 ID 必须唯一，未知字段会被直接拒绝。整个动作列表先在克隆图上执行，任一步失败都会回滚，避免半成品污染原图。

渲染层共享同一份 Scene IR，可以输出 SVG、PNG、原图 overlay 和并排对照；每条构造保留 provenance，便于在工作台中回放“谁提出、如何执行、为什么通过或失败”。

## 从研究脚本收敛为本地工作台

我们把实验管线做成 FastAPI + Next.js 三栏工作台。左侧管理会话、Geometry3K、GeoLaux 与用户导入数据；中间组织题目、模型、工作流、上传文件和 SSE 运行进度；右侧集中显示 Graph、动作 JSON、SVG/PNG 产物与事件时间线。

当前工作流以 YAML 版本化，包含 direct VLM、verified scratchpad、two-pass visual 和 direct-vs-scratchpad 四条路径。API Key 只需保存在后端进程内存，SQLite 使用 WAL；但系统没有账号层，因此定位始终是可信本机研究工具，而不是可直接暴露到公网的服务。

课程记录里有 149 项 Python 测试通过，前后端也能构建。作图工具能按约束画出图，至于模型看图能否多做对题，还得另看。

## Geometry3K：视觉草稿的第一轮负结果

Geometry3K test 共 601 题。我们在模型调用前冻结 eligibility，当前解析器与 DSL 能执行其中 238 题（39.6%），其余 363 题明确保留为 unsupported。配对实验比较原图、基础重绘、验证草图以及验证草图 + Graph JSON；效用将正确答案计为 +3，明确弃答计为 +1，错误、无效或运行失败计为 -1，并使用 10,000 次 paired bootstrap。

| 模型 | 条件 | 总效用 | Accuracy | Invalid |
| --- | --- | ---: | ---: | ---: |
| Qwen3-VL-Plus | 原图 | 238 | 0.500 | 0.004 |
| Qwen3-VL-Plus | 验证草图 | 144 | 0.399 | 0.008 |
| Qwen3-VL-Flash | 原图 | 166 | 0.424 | 0.097 |
| Qwen3-VL-Flash | 验证草图 | 174 | 0.433 | 0.013 |

Plus 的草图臂相对原图平均效用 **-0.395**，95% CI 为 **[-0.588, -0.202]**；Flash 虽多出 8 个总效用点，但平均增益仅 **+0.034**，95% CI **[-0.185, +0.252]**，区间跨过 0。附加 Graph JSON 同样没有改善结果。

<div class="project-callout"><strong>这组题里</strong>Plus 用草图时的均值更低，Flash 的区间跨过了零。</div>

<figure>
  <img src="/project-media/geosketch/correction-case.png" alt="文字和两种不同构造的对照" loading="lazy">
  <figcaption>固定推理预算，比较匹配文字、验证过的构造和换过端点的构造。</figcaption>
</figure>

<span id="两阶段协议通过确认但不能归功于草图" aria-hidden="true"></span>

## 两阶段答题，变化的不止是图

我们把 238 个 eligible 样本固定拆为 146 个 dev 与 92 个一次性 confirm，并预先规定接受条件：平均效用增益至少 +0.15、95% CI 下界大于 0、Invalid 不超过 2%。选中的 `flash-two-pass-original-v1` 先进行长文本视觉分析，再用第二次调用把分析压缩成严格的 `AnswerDecision` JSON；金标准答案从不进入模型请求。

| 模型 / split | 原始单阶段 | 两阶段协议 | 正确数变化 | 平均增益（95% CI） |
| --- | ---: | ---: | ---: | ---: |
| Flash / dev | 102 / 438 | 390 / 438 | 62 → 134 / 146 | +1.973 [1.616, 2.329] |
| Flash / confirm | 64 / 276 | 248 / 276 | 39 → 85 / 92 | **+2.000 [1.565, 2.435]** |
| Plus / confirm | 80 / 276 | 232 / 276 | 43 → 81 / 92 | +1.652 [1.174, 2.130] |

12 题的小样里，原图和加草图的单阶段总效用都是 8/36，两阶段都是 32/36。改成两次调用，分析长度和回答格式也变了，很难单独归因。Flash 确认集的中位延迟为 15.34 秒、P95 为 51.66 秒，Plus 分别为 21.72 秒和 111.49 秒。

<span id="geolaux正确辅助图有信号自动构造仍未过线" aria-hidden="true"></span>

## GeoLaux 上的 18 组图

在 18 组原图和官方辅助图里，保留相同文字再加官方图，效用平均相差 +0.222，区间下界为 0。自动选出的第一张图和同等预算的文字对照都是 38/54，换过端点的图为 34/54。样本很少，难下结论。

<figure>
  <img src="/project-media/geosketch/geolaux-construction-contact-sheet.png" alt="GeoLaux 自动构造人工复核面板" loading="lazy">
  <figcaption>GeoLaux 构造复核面板同时保留题目 ID、动作类型、执行结果与辅助线位置。大量失败集中在圆心、半径、弦、切线和圆周角语义，而不是 SVG 渲染。</figcaption>
</figure>

<span id="下一阶段" aria-hidden="true"></span>

## 还没弄清的事

601 道题里，能拿来比较的只有 238 道。圆相关的题怎么表示、模型有没有读对原图，都会影响后面的比较。那 92 道确认题已经看过答案，不能再拿来调参后当作新题。
