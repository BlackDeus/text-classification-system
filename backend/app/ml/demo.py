import json

from app.services.classification_service import (
    classification_service
)


def main():
    print("Система аналізу текстових звернень")
    print("Для завершення введіть exit.")

    while True:
        title = input("\nЗаголовок: ").strip()

        if title.lower() == "exit":
            break

        text = input("Текст звернення: ").strip()

        if not title or not text:
            print("Заповніть усі поля.")
            continue

        result = classification_service.analyze(
            title, text
        )

        print(
            json.dumps(
                result,
                ensure_ascii=False,
                indent=4
            )
        )


if __name__ == "__main__":
    main()