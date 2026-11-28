from pathlib import Path
from functools import lru_cache

import joblib
import numpy as np


MODEL_PATH = (
    Path(__file__).resolve().parents[2]
    / "artifacts"
    / "model.joblib"
)

MODEL_VERSION = "2.0.0"
CONFIDENCE_THRESHOLD = 0.70
CONFIDENCE_MARGIN = 0.15


@lru_cache(maxsize=1)
def load_model():
    return joblib.load(MODEL_PATH)


def classify_request(title: str, text: str) -> dict:
    model = load_model()
    content = f"{title} {text}".strip()

    features = model.named_steps["tfidf"].transform(
        [content]
    )

    if features.nnz == 0:
        return {
            "predicted_category": None,
            "confidence": None,
            "probabilities": {},
            "requires_review": True,
            "model_version": MODEL_VERSION
        }

    probabilities = model.named_steps[
        "classifier"
    ].predict_proba(features)[0]

    classes = model.classes_
    indices = np.argsort(probabilities)[::-1]

    best = indices[0]
    second = indices[1]

    confidence = float(probabilities[best])
    margin = float(
        probabilities[best] - probabilities[second]
    )

    return {
        "predicted_category": str(classes[best]),
        "confidence": confidence,
        "probabilities": {
            str(category): float(probability)
            for category, probability
            in zip(classes, probabilities)
        },
        "requires_review": (
            confidence < CONFIDENCE_THRESHOLD
            or margin < CONFIDENCE_MARGIN
        ),
        "model_version": MODEL_VERSION
    }