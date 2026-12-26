## What happens after the recommendation?

Suppose everyone orders lunch from the same restaurant at the top of the list. Could couriers keep up? We extended a recommendation assignment to simulate ordering, dispatch and delivery.

Starting with TRD orders, clicks and menu items, we kept candidates within 8 km, ranked the top K for each user and reranked for preference, fairness, ETA and supply. A multinomial logit model simulated orders. We then tried individual, batch and route-based dispatch over multiple time steps.

## What came from data and what we simulated

The Takeout Recommendation Dataset (TRD) covered 11 commercial districts in Beijing from March 1 to 28, 2021. Our records listed 200,000 users, 29,072 merchants, 179,778 product units, 1,068,495 training orders and 230,550 test orders or labels.

TRD lacked coordinates, full courier states and dispatch logs. We placed entities using the distribution of 84,307 GPS points in Yantai from LaDe and simulated positions, workloads, reliability and earnings with a fixed seed. LaDe describes parcel delivery. It gave us rough distributions for speed, service time and concurrent loads.

<div class="project-callout"><strong>Reading the tables</strong>These figures describe our simulation. We defined platform utility ourselves, so read it alongside recall, coverage, exposure inequality, ETA and timeouts.</div>

## Ranking restaurants within reach

We compared Popular, BPR-MF, UserOnly, Seq-Tuned, Logistic-LTR, Seq-xQuAD-Tripartite, Session-SPU-Tripartite and KG-Tripartite. Seq-Tuned used recency at two time scales, repeat purchases, switches between merchants, categories, popularity and quality. The three-sided models also considered preference, fairness, ETA and supply.

KG-Tripartite tracked interests by category, district and price with time decay. It could explain a match via a user’s preferred category. We applied the 8 km limit first and excluded test labels from simulated orders.

<figure class="project-theme-figure">
  <img src="/project-media/foodflow/foodflow-recommendation-light.jpg" alt="FoodFlow recommendation view in light mode" data-theme-image="light" loading="lazy">
  <img src="/project-media/foodflow/foodflow-recommendation-dark.jpg" alt="FoodFlow recommendation view in dark mode" data-theme-image="dark" loading="lazy">
  <figcaption>The view follows the site theme. It shows the user profile, ETA, fairness, courier supply and graph explanation. Test labels are hidden by default.</figcaption>
</figure>

LightGBM was unavailable in that environment. The Logistic-LTR row used logistic regression.

| Model | Recall@20 | NDCG@20 | Coverage@20 | Exposure Gini |
| --- | ---: | ---: | ---: | ---: |
| Popular | 0.0559 | 0.0266 | 0.0151 | 0.9946 |
| BPR-MF | 0.1622 | 0.1009 | 0.1430 | 0.9516 |
| Seq-Tuned | **0.4509** | **0.3428** | 0.2894 | 0.8927 |
| Logistic-LTR | 0.4019 | 0.3241 | **0.4600** | **0.7893** |
| Seq-xQuAD-Tripartite | 0.4309 | 0.3307 | 0.2829 | 0.8856 |
| Session-SPU-Tripartite | 0.4251 | 0.3296 | 0.2851 | 0.8826 |
| KG-Tripartite | 0.4455 | 0.3361 | 0.2897 | 0.8752 |

Seq-Tuned had high recall here. Logistic-LTR covered more merchants. Looking at either column alone would miss the trade-off.

<figure>
  <img src="/project-media/foodflow/tripartite_scorecard.png" alt="Measures for users, merchants and the delivery platform" loading="lazy">
  <figcaption>The order can change depending on whether we measure accuracy, exposure or delivery.</figcaption>
</figure>

## Matching batches and inserting stops

Individual dispatch considered proximity, ETA or workload. Batch dispatch matched orders to available courier slots by maximum weight at each step. Route policies kept pickup and drop-off sequences and used cheapest insertion to estimate detours. Couriers moved along their simulated routes.

Across ten seeds, strategies shared the request stream, starting courier pool and random draws for order selection.

| Recommendation + dispatch | Avg ETA | Timeout | Platform utility |
| --- | ---: | ---: | ---: |
| Popular + Nearest | 54.03 ± 2.50 min | 54.2% | 0.3998 ± 0.0104 |
| Seq-Tuned + MinETA | 29.25 ± 1.67 min | 10.1% | 0.5501 ± 0.0105 |
| Seq-xQuAD + Batch | **24.62 ± 0.95 min** | **3.4%** | 0.5688 ± 0.0067 |
| Session-SPU + Batch | 24.84 ± 0.96 min | 3.6% | 0.5681 ± 0.0066 |
| KG-Tripartite + Batch | 24.98 ± 0.99 min | 3.48% | **0.5697 ± 0.0057** |

Mean utility was 0.5697 for KG + Batch and 0.5688 for Seq-xQuAD + Batch. Some confidence intervals overlapped. Small differences in the means don’t establish a winner.

The first table reports recall per model. The delivery table scores combinations of recommenders and dispatchers, so the rows can’t be paired directly.

## Thirty couriers and 120 couriers

With 120 simulated couriers, KG + Batch averaged 24.98 minutes with 3.48% timeouts. RouteMinETA came in at 25.07 minutes and 3.86%, and RouteBatch at 26.27 minutes and 4.80%.

The order changed with 30 couriers.

| Strategy | Avg ETA | Timeout | Utility | Extra pickups |
| --- | ---: | ---: | ---: | ---: |
| KG + Batch | 39.84 min | 32.06% | 0.5614 | — |
| KG + RouteMinETA | **31.21 min** | **10.94%** | **0.5810** | 67.35% |
| KG + RouteBatch | 32.44 min | 14.14% | 0.5681 | 68.89% |

Taken together, these two scenarios don’t tell us that extra pickups are generally faster.

## What can the assignment tell us?

With mock data we went from preprocessing through offline evaluation of eight models, simulation of 11 strategies and reporting. The 60 tests in the record checked code. The light and dark screenshots came from the Streamlit interface.

We lacked real restaurant locations, courier trajectories and dispatch logs. We ran no live A/B test. Different weights in our utility score might change the ranking.
