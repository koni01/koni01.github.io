"""Score AI answers against the Earth Science Expert Evaluation Set.

Workflow (human-in-the-loop, the way expert AI-training work is done):
1. Ask any AI model the questions in questions.json (closed book).
2. For each answer, mark every rubric criterion 0/1 and note any flags
   (overclaim, hallucinated_spec, wrong_mechanism) in a scores file.
3. Run this script to summarise performance by domain and difficulty.

Scores file format (JSON list):
    [{"id": "ES01", "model": "model-name", "criteria": [1, 1, 0, 1],
      "flags": ["overclaim"]}, ...]

Usage:
    python score_answers.py --scores scores.json
    python score_answers.py --demo
"""

import argparse
import json
import pathlib
from collections import defaultdict

HERE = pathlib.Path(__file__).parent


def load_questions():
    data = json.loads((HERE / "questions.json").read_text(encoding="utf-8"))
    return {q["id"]: q for q in data["questions"]}


def summarise(scores, questions):
    by_model = defaultdict(list)
    by_domain = defaultdict(list)
    flag_counts = defaultdict(int)
    for entry in scores:
        q = questions[entry["id"]]
        earned, possible = sum(entry["criteria"]), len(q["rubric"])
        if len(entry["criteria"]) != possible:
            raise ValueError(f"{entry['id']}: expected {possible} criteria scores")
        by_model[entry["model"]].append((earned, possible))
        by_domain[q["domain"]].append((earned, possible))
        for flag in entry.get("flags", []):
            flag_counts[flag] += 1

    def pct(pairs):
        earned = sum(e for e, _ in pairs)
        possible = sum(p for _, p in pairs)
        return f"{earned}/{possible} rubric points ({100 * earned / possible:.0f}%)"

    print("Overall by model")
    for model, pairs in sorted(by_model.items()):
        print(f"  {model}: {pct(pairs)}")
    print("By domain")
    for domain, pairs in sorted(by_domain.items()):
        print(f"  {domain}: {pct(pairs)}")
    print("Flags raised:", dict(flag_counts) or "none")


def demo():
    questions = load_questions()
    # Illustrative scores only — not a real model evaluation.
    scores = [
        {"id": qid, "model": "demo-model",
         "criteria": [1] * (len(q["rubric"]) - 1) + [0],
         "flags": ["overclaim"] if qid in ("ES03", "ES09") else []}
        for qid, q in questions.items()
    ]
    print("Demo run with illustrative scores (not a real evaluation):\n")
    summarise(scores, questions)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--scores", help="Path to a scores JSON file")
    parser.add_argument("--demo", action="store_true", help="Run with illustrative scores")
    args = parser.parse_args()
    if args.demo:
        demo()
    elif args.scores:
        scores = json.loads(pathlib.Path(args.scores).read_text(encoding="utf-8"))
        summarise(scores, load_questions())
    else:
        parser.error("give --scores FILE or --demo")


if __name__ == "__main__":
    main()
