# Data Science Portfolio — Wine Cultivar Classification

A complete tabular machine-learning workflow in one reproducible
script: explore the data, split it honestly, compare three model
families with cross-validation, evaluate the winner once on a
held-out test set, and inspect which features drive the predictions.

This piece demonstrates the transferable core of data-science work —
careful validation and clear reporting — outside my usual satellite
imagery domain.

## Data

Wine recognition dataset: 178 samples, 13 chemical measurements
(alcohol, malic acid, flavanoids, proline, …), 3 wine cultivars.
Bundled with scikit-learn; originally from the UCI Machine Learning
Repository. No missing values; class counts 59 / 71 / 48.

## Method

1. **Explore** — class balance, missing values, feature means by class.
2. **Split** — stratified 75/25 train/test split (133 / 45 samples),
   fixed seed. The test set is touched once, at the end.
3. **Compare** — logistic regression, RBF support vector machine, and
   random forest (300 trees), each in a pipeline with standard scaling
   where the model needs it. Selection by 5-fold cross-validation on
   the training set only.
4. **Evaluate** — accuracy, per-class precision/recall/F1, and a
   confusion matrix on the held-out test set.
5. **Interpret** — random-forest feature importance.

## Results (actually run, seed 42)

Cross-validation accuracy on the training set:

| Model | CV accuracy |
|---|---|
| Logistic regression | 0.977 ± 0.018 |
| **Support vector machine (RBF)** | **0.993 ± 0.015** |
| Random forest (300 trees) | 0.985 ± 0.030 |

The SVM, selected by cross-validation, scored **0.978 accuracy** on
the held-out test set (44 of 45 correct; the single error was a
class_2 wine predicted as class_1). Full output in `results.txt`.

Most informative features (random forest): flavanoids, colour
intensity, proline, alcohol, and hue — chemically sensible markers
that differ visibly between cultivars in the exploratory table.

## Honest limits

- This is a small, clean, well-separated benchmark dataset. High
  accuracy here demonstrates method, not readiness for messy
  production data.
- With 45 test samples, one error moves accuracy by about 2 points;
  the cross-validation spread is the more honest uncertainty signal.
- No hyperparameter tuning was performed, deliberately: with data this
  small, extensive tuning risks overfitting the validation scheme.

## Run it

```bash
pip install scikit-learn pandas
python wine_classification.py
```

## How to read the output

![Confusion matrix on the held-out test set](figure_confusion_matrix.svg)

*Figure: real result from running the script (seed 42). Rows are the
true cultivar, columns the prediction. The single off-diagonal count
is the only test error.*

The diagonal dominance shows the three cultivars are chemically
well separated. The one error (class_2 predicted as class_1) is the
kind of case to inspect in real work: is that sample atypical, or is
the boundary between those classes genuinely fuzzy? With only 45
test samples, treat the 0.978 accuracy as "about 98%, give or take a
few points" — the cross-validation spread in the README table is the
honest uncertainty.

## Author

Koni Dwi Prasetya, PhD — remote sensing scientist and data analyst.
Portfolio and CV: https://koni01.github.io · Contact: konilead@gmail.com
