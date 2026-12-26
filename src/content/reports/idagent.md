## Why keep ideas and datasets together?

Sometimes we had a hypothesis but no idea which data could support it. Other times we had a promising dataset and wanted to know what questions we could ask. Ideas describe goals, assumptions, methods and contributions. Dataset descriptions list variables, samples, modalities and limits. They often share few keywords.

We used a shared collection of `⟨Idea, Dataset⟩` pairs for two tasks, retrieving datasets and proposing questions about data. Offline processing covered paper collection, extraction, normalization, semantic clustering, retraining and index updates.

<figure>
  <img src="/project-media/idagent/idagent-architecture.png" alt="IDAgent system diagram" loading="lazy">
  <figcaption>Two agents share a vector index. The controller, follow-up questions and tool routing belong to the larger design. The evaluations cover the two task modules below.</figcaption>
</figure>

## Building a corpus from 64,252 papers

We selected five years of papers from CCF A and B venues in AI, databases, data mining and information retrieval. Qwen3-Max extracted ideas and dataset use. We normalized descriptions, merged duplicates, filtered for quality and grouped related datasets.

| Field | Idea–dataset pairs | Source papers |
| --- | ---: | ---: |
| AI | 165,141 | 45,586 |
| Database | 52,801 | 18,666 |
| **Total** | **217,942** | **64,252** |

The same pairs supplied training examples for retrieval and traceable precedents for generation. Search results linked back to papers and used clusters to remove near-duplicate names.

## Finding datasets for an idea

ID-SBERT used a dual encoder with shared weights to map ideas and compound dataset descriptions into one space. We indexed dataset vectors in Faiss ahead of time. Queries needed one encoding and a top-K lookup. With MultipleNegativesRankingLoss, the diagonal held known pairs and the other datasets in a batch served as negatives.

<figure>
  <img src="/project-media/idagent/idea-to-dataset-workflow.png" alt="Retriever training and query flow" loading="lazy">
  <figcaption>ID-SBERT aligns the two types of text. Faiss retrieves neighbors. Clusters help remove aliases and score near matches.</figcaption>
</figure>

We used a random split and two cold-start splits, holding out datasets or ideas. Strict scoring accepted only the annotated dataset. Relaxed-ST also accepted near equivalents from its cluster.

| Field / split | Strict MRR | Strict R@10 | Relaxed-ST MRR | Relaxed-ST R@10 |
| --- | ---: | ---: | ---: | ---: |
| AI / random | 0.1426 | 0.2764 | 0.2957 | 0.5802 |
| AI / dataset | 0.1326 | 0.2446 | 0.2798 | 0.5482 |
| AI / idea | 0.1273 | 0.2257 | 0.2722 | 0.5097 |
| Database / random | **0.1809** | 0.3511 | **0.3334** | **0.6546** |
| Database / dataset | 0.1700 | 0.3559 | 0.2774 | 0.6494 |
| Database / idea | 0.1433 | 0.2583 | 0.3052 | 0.5789 |

In the recorded comparisons the fine-tuned retriever ranked above BM25, TF-IDF, SVD, ItemCF, Popularity and zero-shot SBERT across the splits and scoring rules. Strict MRR was about 4.23–5.46 times the zero-shot value in AI and 8.29–11.24 times in databases. Unseen ideas were among the hardest cases.

<figure>
  <img src="/project-media/idagent/retrieval-mrr-by-split.png" alt="Strict MRR by cold-start split" loading="lazy">
  <figcaption>Strict MRR for the best fine-tuned model was higher on the database corpus for all three splits.</figcaption>
</figure>

## When clusters helped and when they didn’t

We compared a single similarity threshold with a two-stage procedure that asked a language model to resolve ambiguous pairs. In AI, the second procedure rejected 42,269 high-similarity edges and accepted 99,131 judged equivalent below 0.85.

All 12 leading field, split and scoring configurations used `train_scheme=none`. Mean strict MRR was **0.1494** without extra positives, **0.0648** with single-threshold expansion and **0.0683** with two-stage expansion.

<figure>
  <img src="/project-media/idagent/cluster-coverage.png" alt="Coverage for two semantic clustering methods" loading="lazy">
  <figcaption>Broader cluster coverage didn’t give higher ranking scores. We used clusters for deduplication and relaxed evaluation.</figcaption>
</figure>

<div class="project-callout"><strong>A negative result</strong>A near match can be useful for scoring. Treating every member of a cluster as a training match blurred the association between an idea and its dataset.</div>

## From data to ideas through retrieval and revision

We parsed the target dataset and retrieved precedents from about 46,000 AI or 19,000 database ideas. Adaptation, reflection and revision produced six fields covering the title, background, goal, method, expected results and novelty. We removed ideas paired directly with the test dataset from the pool to limit leakage.

<figure>
  <img src="/project-media/idagent/dataset-to-idea-raro.png" alt="Retrieve, adapt, reflect and optimize" loading="lazy">
  <figcaption>RARO retrieves precedents, adapts them to the data and revises the proposal. A separate model scores the output offline.</figcaption>
</figure>

With reflection, ID-SBERT RAG scored 8.26 overall in AI, up 0.10 from the version without it. In databases the scores were 8.21 and 8.30. The differences were mostly in specificity and relevance. Feasibility didn’t improve alongside them.

A single model judged these proposals. We had no blinded panel of readers. Candidate counts varied too. On databases, ID-SBERT retained 515 candidates and BM25 retained 1,000. Differences in coverage could affect the means.

## What the archived results let us check

The analysis record shows **32 passing tests**, a **14-page manuscript** and agreement between 12 sets of strict and relaxed retrieval figures and their CSVs.

The archive lacks the raw training CSVs, individual generated responses and judge records. We can’t retrain from scratch or recompute the generation means from it. The paper reported 78.5% high-confidence equivalence in 400 sampled clusters. The sample’s `manual_label` and `manual_notes` fields were empty, so we couldn’t verify that estimate.

There is no web, Gradio or Streamlit demo. The figures cover retrieval and retrieval-augmented generation. The controller, routing, follow-up questions, tool calls and feedback still need an end-to-end evaluation together.
