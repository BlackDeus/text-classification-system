from time import perf_counter

from app.ml.classifier import classify_request
from app.ml.priority import calculate_priority


class ClassificationService:

    def analyze(self, title: str, text: str) -> dict:
        start = perf_counter()

        classification = classify_request(title, text)
        priority = calculate_priority(title, text)

        requires_review = (
            classification["requires_review"]
            or priority["requires_review"]
        )

        return {
            **classification,
            **priority,
            "requires_review": requires_review,
            "processing_time_ms": (
                perf_counter() - start
            ) * 1000
        }


classification_service = ClassificationService()