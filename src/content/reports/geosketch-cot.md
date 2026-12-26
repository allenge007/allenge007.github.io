## Does a valid construction make the problem easier?

We had two questions. Did the model’s proposed line make geometric sense? And would seeing it help the model solve the problem?

We recorded the graph, drawing commands, execution, checks and rendering separately. Each step kept its inputs, outputs and reasons for failure. Only a complete, verified drawing went back to the model as SVG or PNG.

<figure>
  <img src="/project-media/geosketch/trapezoid-scratchpad.png" alt="An extra line in a trapezoid problem" loading="lazy">
  <figcaption>Mark H on ray BG so that BH = CD, then join D to H. Check the position and distance before rendering.</figcaption>
</figure>

## From a graph to drawing instructions

Graph Schema v2 used endpoint arrays for segments, lines and rays, alongside points, goals, provenance and confidence. We checked parallel and perpendicular lines, equal lengths, midpoints, intersections, perpendicular feet, collinearity and incidence. Distance tolerances scaled with the diagram. We normalized angular errors.

The language had 12 constrained actions, from highlighting an object to copying a length along a ray. We rejected duplicate IDs and unknown fields. All actions ran on a copy of the graph so one failed step could roll back the whole construction.

A shared scene representation produced SVG, PNG, overlays and side-by-side views. We could replay who suggested a line, how it was drawn and why a check failed.

## A local workbench

The FastAPI and Next.js interface had three columns. The first held sessions, Geometry3K, GeoLaux and imported data. The middle showed the question, model, workflow, files and streamed progress. The last showed the graph, JSON actions, rendered images and event history.

Four versioned YAML workflows covered direct answers, verified sketches, two visual passes and a comparison of direct answers with sketches. The server held keys in memory and used SQLite in WAL mode. Without user accounts this was for a trusted local machine.

The class project recorded 149 passing Python tests and successful builds. Those checks could tell us whether the tool worked. We still had to look at the answers.

## The first Geometry3K comparison

Before querying the models we identified 238 of 601 test problems (39.6%) that our parser and drawing language could handle. We left 363 marked unsupported. We compared the original image, a redraw, a verified sketch and a sketch with graph JSON. Our utility score awarded 3 for a correct answer and 1 for abstaining, and deducted 1 for an error, invalid answer or failed run. We used 10,000 paired bootstrap samples.

| Model | Image | Total utility | Accuracy | Invalid |
| --- | --- | ---: | ---: | ---: |
| Qwen3-VL-Plus | Original | 238 | 0.500 | 0.004 |
| Qwen3-VL-Plus | Verified sketch | 144 | 0.399 | 0.008 |
| Qwen3-VL-Flash | Original | 166 | 0.424 | 0.097 |
| Qwen3-VL-Flash | Verified sketch | 174 | 0.433 | 0.013 |

For Plus the mean difference was −0.395 (95% CI [−0.588, −0.202]). Flash scored eight more points in total, a mean difference of +0.034 (95% CI [−0.185, +0.252]). Adding graph JSON didn’t help here either.

<div class="project-callout"><strong>On this subset</strong>Plus scored lower with a sketch. The interval for Flash included zero.</div>

<figure>
  <img src="/project-media/geosketch/correction-case.png" alt="Text and two different constructions" loading="lazy">
  <figcaption>We gave matched text, a verified construction and one with swapped endpoints the same reasoning budget.</figcaption>
</figure>

## More than the picture changed on the second pass

We split the 238 problems into 146 for development and 92 for a single confirmation run. We looked for a mean difference of at least +0.15, a positive lower 95% bound and no more than 2% invalid answers. In `flash-two-pass-original-v1` the first call produced a long analysis and the second condensed it into strict `AnswerDecision` JSON. Requests omitted the answer key.

| Model / split | One pass | Two passes | Correct | Mean difference (95% CI) |
| --- | ---: | ---: | ---: | ---: |
| Flash / dev | 102 / 438 | 390 / 438 | 62 → 134 / 146 | +1.973 [1.616, 2.329] |
| Flash / confirm | 64 / 276 | 248 / 276 | 39 → 85 / 92 | **+2.000 [1.565, 2.435]** |
| Plus / confirm | 80 / 276 | 232 / 276 | 43 → 81 / 92 | +1.652 [1.174, 2.130] |

In a 12-problem pilot, both the original and the extra sketch scored 8/36 in one pass and 32/36 in two. The length of the analysis and the answer format changed too. On the confirmation set, median and 95th-percentile latency were 15.34 and 51.66 seconds for Flash, and 21.72 and 111.49 seconds for Plus.

## Eighteen pairs of GeoLaux diagrams

With the same text, adding the official diagram corresponded to a mean difference of +0.222, with a lower bound of zero. The top automatic construction and matched text both scored 38/54. Swapping endpoints yielded 34/54. It’s a small sample.

<figure>
  <img src="/project-media/geosketch/geolaux-construction-contact-sheet.png" alt="GeoLaux construction review sheet" loading="lazy">
  <figcaption>The sheet records problem IDs, actions, outcomes and line positions. Many errors involved centers, radii, chords, tangents and inscribed angles.</figcaption>
</figure>

## What we still don’t know

Only 238 of 601 problems made it into the comparison. How we represent circles and how well the model reads the original diagram both matter. Once we’ve seen the answers to those 92 problems, we can’t tune against them and still call them unseen.
