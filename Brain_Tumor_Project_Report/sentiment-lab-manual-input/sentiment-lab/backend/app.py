from collections import Counter, defaultdict
from math import log
from pathlib import Path
import re

from flask import Flask, jsonify, request
from dataset import TRAIN_SET, TEST_SET

BASE = Path(__file__).resolve().parent.parent
app = Flask(__name__, static_folder=str(BASE / "frontend"), static_url_path="")
SCORES = []

# A small sentiment vocabulary makes the quick predictor useful even when
# students have not entered their own clues yet.
POSITIVE_WORDS = {
    "amazing", "awesome", "beautiful", "best", "brilliant", "charming", "clever",
    "enjoy", "enjoyed", "enjoyable", "excellent", "exciting", "fantastic", "fun",
    "funny", "good", "great", "happy", "impressive", "interesting", "joyful",
    "love", "loved", "lovely", "memorable", "perfect", "positive", "satisfying",
    "strong", "wonderful", "fresh", "entertaining", "engaging", "like", "liked",
    "easy", "helpful", "useful", "simple", "smooth", "reliable", "fast", "friendly",
    "clear", "clean", "convenient", "effective", "comfortable", "recommend", "recommended",
    "pleasant", "success", "successful", "satisfied", "satisfying", "love", "lovely"
}
NEGATIVE_WORDS = {
    "annoying", "awful", "bad", "boring", "confusing", "disappointing", "dull",
    "flat", "frustrating", "hate", "hated", "horrible", "lifeless", "mess", "poor",
    "pointless", "predictable", "terrible", "weak", "worse", "worst", "slow", "ruined",
    "dislike", "disliked", "waste", "painfully",
    "difficult", "useless", "complicated", "slow", "broken", "unhelpful", "unreliable",
    "expensive", "confusing", "frustrating", "problem", "problems", "failure", "fail",
    "regret", "regretted", "regretful", "dislike", "disliked", "unpleasant",
    "useless", "inconvenient", "unfriendly", "unacceptable", "disaster", "disasterous"
}

POSITIVE_PHRASES = {
    "not bad", "not terrible", "very good", "really good", "well made",
    "worth watching", "worth buying", "worth the money", "good value",
    "easy to use", "easy to understand", "works well", "works perfectly",
    "high quality", "great value", "highly recommend", "would recommend",
    "love this product", "love this app"
}
NEGATIVE_PHRASES = {
    "not good", "not great", "very bad", "really bad", "waste of time",
    "not worth watching", "not worth buying", "not worth the money",
    "regret buying", "regret purchasing", "regret this purchase",
    "waste of money", "waste my money", "wasted my money",
    "does not work", "doesn't work", "did not work", "didn't work",
    "hard to use", "difficult to use", "poor quality", "bad quality",
    "very disappointing", "really disappointing", "not helpful", "not useful"
}
NEGATIONS = {"not", "never", "no", "hardly", "neither", "without"}


def words(text):
    return re.findall(r"[a-z]+(?:'[a-z]+)?", text.lower())


def normalise_terms(values):
    if not isinstance(values, list):
        return []
    result = []
    for value in values:
        if isinstance(value, str):
            value = value.strip().lower()
            if value and value not in result:
                result.append(value[:60])
    return result


def phrase_hits(text, phrases):
    source = re.sub(r"\s+", " ", text.lower()).strip()
    return [phrase for phrase in phrases if phrase in source]


def lexicon_model(text, positive, negative):
    tokens = words(text)
    source = " ".join(tokens)
    pos_hits = []
    neg_hits = []

    # User-defined clues can be words or short phrases.
    for term in positive:
        if term in source:
            pos_hits.append(term)
    for term in negative:
        if term in source:
            neg_hits.append(term)

    # Built-in vocabulary makes prediction useful even before the student
    # creates custom clues.
    for token in tokens:
        if token in POSITIVE_WORDS and token not in pos_hits:
            pos_hits.append(token)
        if token in NEGATIVE_WORDS and token not in neg_hits:
            neg_hits.append(token)

    pos_phrase_hits = phrase_hits(text, POSITIVE_PHRASES)
    neg_phrase_hits = phrase_hits(text, NEGATIVE_PHRASES)
    for item in pos_phrase_hits:
        if item not in pos_hits:
            pos_hits.append(item)
    for item in neg_phrase_hits:
        if item not in neg_hits:
            neg_hits.append(item)

    # First handle explicit multi-word sentiment expressions. These should
    # override the individual word scores: "not good" is negative although
    # the word "good" itself is positive.
    if neg_phrase_hits and not pos_phrase_hits:
        score = -3 * len(neg_phrase_hits)
    elif pos_phrase_hits and not neg_phrase_hits:
        score = 3 * len(pos_phrase_hits)
    else:
        score = 0
        for index, token in enumerate(tokens):
            value = 1 if token in POSITIVE_WORDS else -1 if token in NEGATIVE_WORDS else 0
            if not value:
                continue

            # Look back up to three words for negation. This handles examples
            # such as "not very good" as well as "never helpful".
            window = tokens[max(0, index - 3):index]
            if any(item in NEGATIONS for item in window):
                value *= -1
            score += value

        # Custom clues get an additional weight because they are the student's
        # learned classification rules.
        score += len([x for x in pos_hits if x in positive]) * 2
        score -= len([x for x in neg_hits if x in negative]) * 2

    if score > 0:
        label = "positive"
    elif score < 0:
        label = "negative"
    else:
        label = "uncertain"

    # Confidence is based on the strength of the lexical evidence rather than
    # merely returning 50% for a sentence containing one obvious clue.
    confidence = 50 if score == 0 else min(98, 55 + abs(score) * 10)

    return {
        "label": label,
        "score": score,
        "positive_hits": pos_hits,
        "negative_hits": neg_hits,
        "confidence": confidence,
    }


class SimpleNB:
    """Small multinomial Naive Bayes classifier implemented without sklearn."""

    def __init__(self, samples):
        self.class_docs = Counter()
        self.term_counts = defaultdict(Counter)
        self.vocabulary = set()
        for sentence, category in samples:
            self.class_docs[category] += 1
            tokens = words(sentence)
            self.term_counts[category].update(tokens)
            self.vocabulary.update(tokens)
        self.total_docs = sum(self.class_docs.values())

    def classify(self, sentence):
        tokens = words(sentence)
        if not tokens:
            return "uncertain"

        best_label, best_value = None, float("-inf")
        size = max(len(self.vocabulary), 1)
        for label in self.class_docs:
            counts = self.term_counts[label]
            denominator = sum(counts.values()) + size
            value = log(self.class_docs[label] / self.total_docs)
            for token in tokens:
                value += log((counts[token] + 1) / denominator)
            if value > best_value:
                best_label, best_value = label, value
        return best_label

    def key_terms(self, label, amount=7):
        other = "negative" if label == "positive" else "positive"
        candidates = sorted(
            self.vocabulary,
            key=lambda term: self.term_counts[label][term] - self.term_counts[other][term],
            reverse=True,
        )
        return [term for term in candidates if len(term) > 3][:amount]


NB = SimpleNB(TRAIN_SET)


def combined_model(text, positive, negative):
    lex = lexicon_model(text, positive, negative)
    nb = NB.classify(text)

    # If the lexicon finds a clear sentiment, prefer it. This prevents a tiny
    # training set from giving surprising results for obvious phrases such as
    # "not good" or "excellent movie".
    if lex["label"] != "uncertain":
        final = lex["label"]
    else:
        final = nb

    return {**lex, "label": final, "naive_bayes": nb}


def evaluate(positive, negative, samples):
    rows = []
    hits = 0
    for sentence, actual in samples:
        result = combined_model(sentence, positive, negative)
        correct = result["label"] == actual
        hits += int(correct)
        rows.append({
            "text": sentence,
            "truth": actual,
            "predicted": result["label"],
            "correct": correct,
            "matched": result["positive_hits"] + result["negative_hits"],
        })
    return rows, hits


@app.get("/")
def home():
    return app.send_static_file("index.html")


@app.get("/api/training")
def training():
    return jsonify([{"text": text, "label": label} for text, label in TRAIN_SET])


@app.post("/api/classify")
def classify():
    data = request.get_json(silent=True) or {}
    text = str(data.get("text", ""))[:1000].strip()
    if not text:
        return jsonify({"error": "Enter a review first."}), 400

    positive = normalise_terms(data.get("positive"))
    negative = normalise_terms(data.get("negative"))
    result = combined_model(text, positive, negative)
    return jsonify({
        "result": result,
        "rules": result,
        "naive_bayes": result["naive_bayes"],
    })


@app.post("/api/score")
def score():
    data = request.get_json(silent=True) or {}
    positive = normalise_terms(data.get("positive"))
    negative = normalise_terms(data.get("negative"))

    # Students provide their own sentences and their known labels for evaluation.
    raw_samples = data.get("samples", [])
    samples = []
    if isinstance(raw_samples, list):
        for item in raw_samples[:100]:
            if not isinstance(item, dict):
                continue
            sentence = str(item.get("text", "")).strip()[:1000]
            label = str(item.get("label", "")).strip().lower()
            if sentence and label in {"positive", "negative"}:
                samples.append((sentence, label))
    if not samples:
        return jsonify({"error": "Add at least one manual sentence and choose its actual sentiment before evaluating."}), 400

    rows, correct = evaluate(positive, negative, samples)
    nb_correct = sum(NB.classify(text) == label for text, label in samples)
    manual_accuracy = round(correct * 100 / len(samples), 1)
    nb_accuracy = round(nb_correct * 100 / len(samples), 1)

    team = str(data.get("team", "")).strip()[:30]
    if team:
        SCORES[:] = [item for item in SCORES if item["team"].lower() != team.lower()]
        SCORES.append({"team": team, "accuracy": manual_accuracy, "terms": len(positive) + len(negative)})
        SCORES.sort(key=lambda x: (-x["accuracy"], x["terms"]))

    return jsonify({
        "accuracy": manual_accuracy,
        "naive_bayes_accuracy": nb_accuracy,
        "rows": rows,
        "naive_bayes_hint": {"positive": NB.key_terms("positive"), "negative": NB.key_terms("negative")},
    })


@app.get("/api/scoreboard")
def scoreboard():
    return jsonify(SCORES)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
