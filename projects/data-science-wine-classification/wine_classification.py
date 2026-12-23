"""Data Science Portfolio: Wine Cultivar Classification.

A complete, reproducible tabular machine-learning workflow:
explore -> split -> scale -> compare models with cross-validation ->
evaluate once on a held-out test set -> inspect feature importance.

Dataset: Wine recognition dataset (178 samples, 13 chemical features,
3 cultivars), bundled with scikit-learn; originally from the UCI
Machine Learning Repository. Small and clean, which makes it ideal
for demonstrating method rather than chasing leaderboard scores.

Run:
    pip install scikit-learn pandas
    python wine_classification.py
"""

import pandas as pd
from sklearn.datasets import load_wine
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC


def main():
    data = load_wine(as_frame=True)
    X, y = data.data, data.target
    print(f"Dataset: {X.shape[0]} samples, {X.shape[1]} features, "
          f"{y.nunique()} classes {list(data.target_names)}")
    print("Class counts:", y.value_counts().sort_index().to_dict())
    print("Missing values:", int(X.isna().sum().sum()))
    print("\nFeature summary (mean by class):")
    print(pd.concat([X, y.rename('cultivar')], axis=1)
          .groupby('cultivar').mean().round(2).T.to_string())

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, stratify=y, random_state=42)
    print(f"\nTrain: {len(X_train)} samples | Test (held out): {len(X_test)} samples")

    models = {
        "Logistic regression": Pipeline([
            ("scale", StandardScaler()),
            ("model", LogisticRegression(max_iter=1000)),
        ]),
        "Support vector machine (RBF)": Pipeline([
            ("scale", StandardScaler()),
            ("model", SVC()),
        ]),
        "Random forest (300 trees)": RandomForestClassifier(
            n_estimators=300, random_state=42),
    }

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    print("\n5-fold cross-validation on the training set:")
    results = {}
    for name, model in models.items():
        scores = cross_val_score(model, X_train, y_train, cv=cv)
        results[name] = scores.mean()
        print(f"  {name}: {scores.mean():.3f} ± {scores.std():.3f}")

    best_name = max(results, key=results.get)
    best = models[best_name].fit(X_train, y_train)
    pred = best.predict(X_test)
    print(f"\nBest by cross-validation: {best_name}")
    print(f"Held-out test accuracy: {accuracy_score(y_test, pred):.3f}")
    print("\nClassification report (test set):")
    print(classification_report(y_test, pred, target_names=data.target_names))
    print("Confusion matrix (rows = true, columns = predicted):")
    print(confusion_matrix(y_test, pred))

    forest = models["Random forest (300 trees)"].fit(X_train, y_train)
    importance = pd.Series(forest.feature_importances_, index=X.columns)
    print("\nRandom-forest feature importance (top 5):")
    print(importance.sort_values(ascending=False).head(5).round(3).to_string())


if __name__ == "__main__":
    main()
