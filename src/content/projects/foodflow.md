---
slug: foodflow
title:
  zh: FoodFlow：多方推荐与履约仿真
  en: "FoodFlow: Recommendation & Fulfillment Simulation"
summary:
  zh: 这是一次课程作业。我们在午高峰的外卖仿真里试了让骑手顺路多接一单，没能证明这样派单普遍比批量派单快。
  en: For a class project, we simulated the lunch rush and let couriers pick up an extra order along the way. We couldn’t show that this was generally faster than assigning orders in batches.
problem:
  zh: 外卖推荐的离线最优不一定是系统最优。热门或远距离商家可能提高短期命中，却会制造曝光集中、爆单、骑手负载和超时风险。
  en: Offline recommendation gains may create concentrated exposure, overloaded merchants, courier imbalance, and delivery delays downstream.
work:
  zh: 我们实现八类推荐/重排模型、服务圈约束、知识图谱解释、批量与路径派单、多时间步仿真和 Streamlit 决策台，并让 CLI、前端和报告共享同一套策略注册表。
  en: We implemented eight recommenders/rerankers, serviceability constraints, KG explanations, batch and route-aware dispatch, multi-step simulation, and a shared Streamlit workbench.
outcome:
  zh: 两种骑手规模下的平均时间排序不同，仿真数据不足以判断真实派单效果。
  en: The order of the simulated mean times changed with the size of the courier pool. We don’t know how these policies would fare in practice.
date: "2026"
role:
  zh: 推荐、仿真、实验与交互实现
  en: Recommendation, simulation, evaluation & UI
status:
  zh: 课程作业 · 仿真
  en: Class project · simulation
stack: [Python, Pandas, scikit-learn, Streamlit, Plotly, NetworkX, pytest]
metrics:
  - value: "0.4509"
    label: { zh: Seq-Tuned Recall@20, en: Seq-Tuned Recall@20 }
  - value: "24.98 min"
    label: { zh: KG + Batch 平均 ETA, en: KG + Batch mean ETA }
  - value: "0.5697"
    label: { zh: KG + Batch 仿真效用, en: simulated utility for KG + Batch }
featured: false
image: /project-media/foodflow/foodflow-dispatch-light.jpg
imageDark: /project-media/foodflow/foodflow-dispatch-dark.jpg
imageAlt:
  zh: FoodFlow 仿真界面的订单、骑手和路线
  en: Orders, couriers and routes in the FoodFlow simulation
links:
  - label: { zh: GitHub 仓库, en: GitHub repository }
    url: https://github.com/HSZGB/FoodFlow
---

## 推荐列表之后，系统发生了什么

做这个作业时，我们想知道，一家店排在推荐列表前面，后面会发生什么？要是午饭时间大家都点了同一家店，骑手来得及送吗？于是我们在推荐之后接上了模拟下单、派单和配送。

完整闭环是：TRD 订单与点击/菜品信号 → 8 km 服务圈候选 → 用户—商家 Top-K 排序 → 偏好/公平/ETA/供给联合重排 → MNL 模拟下单 → 逐单、批量或路径插单派单 → 多时间步高峰仿真 → 联合评价。

<span id="数据规模与诚实边界" aria-hidden="true"></span>

## 哪些数据是真的，哪些是模拟的

推荐侧用的是 Takeout Recommendation Dataset（TRD），覆盖北京 11 个商圈，时间为 2021 年 3 月 1 日至 28 日。作业记录有 200,000 位用户、29,072 家商户、179,778 个 SPU、1,068,495 条训练订单和 230,550 条测试订单或标签。

TRD 没有真实经纬度，也没有完整骑手状态与平台派单记录。我们把实体嵌入 84,307 个 LaDe 烟台配送 GPS 点形成的城市空间分布，并用固定 seed 合成骑手位置、负载、可靠性与收入。LaDe 只用于校准速度、服务时长和并发负载分布，而且它是末端包裹配送数据，不是外卖派单数据。

<div class="project-callout"><strong>数据口径</strong>FoodFlow 比较的是同一仿真环境下的策略差异，不宣称还原工业平台的绝对指标；平台效用也是本项目定义的综合指标，必须与 Recall、Coverage、Gini、ETA 和超时率并列解释。</div>

## 推荐层：准确率、公平和履约特征进入同一候选集

我们比较 Popular、BPR-MF、UserOnly、Seq-Tuned、Logistic-LTR、Seq-xQuAD-Tripartite、Session-SPU-Tripartite 与 KG-Tripartite。Seq-Tuned 用快/慢最近性、复购、商家转移、品类、热度和质量构造可解释序列信号；三方模型进一步把用户偏好、商家公平、ETA 与可用供给加入重排。

KG-Tripartite 还会建立时间衰减的品类、区域和价位兴趣路径，输出“用户—品类—商家”等解释。所有候选先经过 8 km 服务圈硬约束；测试标签不会进入模拟下单过程。

<figure class="project-theme-figure">
  <img src="/project-media/foodflow/foodflow-recommendation-light.jpg" alt="FoodFlow 浅色推荐决策页面" data-theme-image="light" loading="lazy">
  <img src="/project-media/foodflow/foodflow-recommendation-dark.jpg" alt="FoodFlow 深色推荐决策页面" data-theme-image="dark" loading="lazy">
  <figcaption>同一推荐案例会随网站主题切换浅色/深色截图。页面同时展示用户画像、候选 ETA、公平分、可用运力与图谱解释，测试期命中标签默认隐藏。</figcaption>
</figure>

那次环境里没有装 LightGBM，结果表里的 Logistic-LTR 用的是逻辑回归。

| 模型 | Recall@20 | NDCG@20 | Coverage@20 | Exposure Gini |
| --- | ---: | ---: | ---: | ---: |
| Popular | 0.0559 | 0.0266 | 0.0151 | 0.9946 |
| BPR-MF | 0.1622 | 0.1009 | 0.1430 | 0.9516 |
| Seq-Tuned | **0.4509** | **0.3428** | 0.2894 | 0.8927 |
| Logistic-LTR | 0.4019 | 0.3241 | **0.4600** | **0.7893** |
| Seq-xQuAD-Tripartite | 0.4309 | 0.3307 | 0.2829 | 0.8856 |
| Session-SPU-Tripartite | 0.4251 | 0.3296 | 0.2851 | 0.8826 |
| KG-Tripartite | 0.4455 | 0.3361 | 0.2897 | 0.8752 |

这张表里，Seq-Tuned 的 Recall 较高，Logistic-LTR 覆盖的商家更多。只看其中一列，很容易错过另一列。

<figure>
  <img src="/project-media/foodflow/tripartite_scorecard.png" alt="FoodFlow 用户、商家与平台三方指标卡" loading="lazy">
  <figcaption>同一策略在用户准确率、商家曝光和平台履约上可能得到不同排序，因此我们避免只挑一个最漂亮的离线数字。</figcaption>
</figure>

## 履约层：批量匹配与路径插单

逐单策略包括最近骑手、最小 ETA 与负载感知；批量策略把骑手容量展开为槽位，用最大权匹配处理同一时间步的订单。路径策略维护取餐/送达航点序列，通过 cheapest insertion 计算边际绕行，并让骑手在仿真中沿路径移动，而不是“派单即瞬移”。

作业中用 10 个种子，让各策略共用请求流、初始骑手池和模拟下单的随机数流。

| 推荐 + 调度 | Avg ETA | Timeout | Platform Utility |
| --- | ---: | ---: | ---: |
| Popular + Nearest | 54.03 ± 2.50 min | 54.2% | 0.3998 ± 0.0104 |
| Seq-Tuned + MinETA | 29.25 ± 1.67 min | 10.1% | 0.5501 ± 0.0105 |
| Seq-xQuAD + Batch | **24.62 ± 0.95 min** | **3.4%** | 0.5688 ± 0.0067 |
| Session-SPU + Batch | 24.84 ± 0.96 min | 3.6% | 0.5681 ± 0.0066 |
| KG-Tripartite + Batch | 24.98 ± 0.99 min | 3.48% | **0.5697 ± 0.0057** |

KG + Batch 的平台效用均值为 0.5697，Seq-xQuAD + Batch 为 0.5688。部分策略的置信区间重叠，不能凭这点差距就排出高下。

推荐表按模型统计 Recall，履约表按推荐与调度的组合统计平台效用。两张表的比较单位不同，不能直接配对。

<span id="路径插单只在容量压力下体现价值" aria-hidden="true"></span>

## 30 名骑手和 120 名骑手

模拟 120 名骑手时，KG + Batch 的平均时间与超时率为 24.98 min / 3.48%，RouteMinETA 为 25.07 min / 3.86%，RouteBatch 为 26.27 min / 4.80%。

把骑手数设成 30，表里三行的顺序就变了。

| 策略 | Avg ETA | Timeout | Utility | 顺路接单率 |
| --- | ---: | ---: | ---: | ---: |
| KG + Batch | 39.84 min | 32.06% | 0.5614 | — |
| KG + RouteMinETA | **31.21 min** | **10.94%** | **0.5810** | 67.35% |
| KG + RouteBatch | 32.44 min | 14.14% | 0.5681 | 68.89% |

两组结果摆在一起看，没法说顺路接单普遍更快。

<span id="复现与阶段成果" aria-hidden="true"></span>

## 这份作业能说明什么

当时用模拟数据串过预处理、8 个推荐模型的离线评估、11 种策略仿真和报告。记录里的 60 个测试是代码检查。上面的深浅色截图来自 Streamlit 界面。

没有真实的商家位置、骑手轨迹和派单记录，也没做线上 A/B 测试。我们给平台效用定的权重换一换，排序也可能跟着变。
