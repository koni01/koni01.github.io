# Earth Science Expert Evaluation Set

A small, expert-written benchmark for judging how well AI models answer
Earth observation and environmental-science questions — the kind of
work behind today's remote **AI training and evaluation** roles for
PhD holders: write hard questions in your field, provide the reference
answer an expert would give, and grade model answers against a rubric.

## Why this exists

AI labs increasingly pay doctoral researchers to find where models
reason badly in their discipline. In Earth science the common failure
is not missing facts — it is **overclaiming**: treating NDVI as proof
of reclamation, surface temperature as air temperature, or a flood
extent map as a damage assessment. This set is built to catch exactly
that.


## Theory — why rubrics, not impressions

A fluent answer can sound expert while quietly overclaiming. Scoring
against pre-written, checkable criteria separates three different
things: factual recall, correct mechanism, and calibrated language
(what the data do *not* show). Keeping failure flags separate from
points matters because in Earth observation a single overclaim —
"NDVI rose, therefore reclamation succeeded" — can drive a wrong
management decision even when the rest of the answer is correct.

![Rubric coverage of the 12 questions](figure_rubric_coverage.svg)

*Figure: real contents of `questions.json` — 12 questions, 48 rubric
criteria, with overclaim flags on 11 of 12 items by design.*

## How to read the output

- **Criteria met / total** shows completeness, not trustworthiness.
- **Flags** show trustworthiness: any `overclaim` flag means the answer
  should not be quoted to a decision-maker without correction, however
  many points it earned.
- **Domain pattern** matters more than the total: a model strong on
  indices but weak on SAR mechanism is unsafe for flood work.

## Validation ideas

- Have a second Earth-science expert score the same answers blind and
  report inter-rater agreement before trusting rankings.
- Add paraphrased variants of each question; a robust model should not
  flip its answer when wording changes.
- Re-check reference answers whenever sensor specifications change.

## Contents

- `questions.json` — 12 original questions across remote sensing, SAR,
  vegetation indices, land surface temperature, classification
  accuracy, change detection, deep learning, flooding, carbon,
  surveying/GIS, erosion, and scientific communication. Each has a
  reference answer, a point-weighted rubric (binary criteria), and
  flags for failure modes (`overclaim`, `hallucinated_spec`,
  `wrong_mechanism`).
- `score_answers.py` — summarises human/judge scores by model and
  domain, and counts flags. Includes a `--demo` mode with illustrative
  scores (clearly labelled, not a real evaluation).

## How to use

1. Ask any AI model the questions, closed book (no browsing).
2. Score each answer against the rubric: 1 if the criterion is met,
   0 if not. Note any flags.
3. Save scores as JSON and run:

```bash
python score_answers.py --scores scores.json
```

Scores format:

```json
[{"id": "ES01", "model": "model-name", "criteria": [1, 1, 0, 1],
  "flags": ["overclaim"]}]
```

## Design choices

- **Rubrics over vibes.** Every criterion is a checkable statement, so
  two graders should mostly agree.
- **Flags separate from points.** An answer can earn rubric points and
  still be flagged for overclaiming — in expert work, that distinction
  matters.
- **Reference answers stay honest.** Each one models the calibrated
  language expected from a scientist: what the data show, what they do
  not show, and what to check next.

## Honest limits

- Twelve questions is a demonstration set, not a publishable
  benchmark; a serious version needs hundreds of items, multiple
  graders, and inter-rater agreement reporting.
- No model has been evaluated with this set yet; the demo scores are
  illustrative only.
- Questions reflect one expert's field (Earth observation /
  environmental science) and should be peer-reviewed before use in
  hiring or procurement decisions.

## Inspiration and credit

The format — expert questions, reference answers, point-weighted
rubrics, and failure flags — follows the pattern of public LLM
evaluation projects such as the
[Russian Property Management LLM Benchmark](https://github.com/toplenboren/ru-prop-management-eval),
where each question carries an expert reference answer and rubric.
All questions, answers, and rubrics here are original.

## Author

Koni Dwi Prasetya, PhD — remote sensing scientist.
Portfolio and CV: https://koni01.github.io · Code: https://github.com/koni01
