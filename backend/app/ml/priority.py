import re

from app.ml.preprocessing import preprocess_text


RULES = [
    (
        "security_threat", 10,
        [
            r"зламали",
            r"злам акаунт",
            r"злам облікового запису",
            r"злам профіл",
            r"несанкціонований доступ",
            r"викрали.*дані",
            r"викрали.*акаунт",
            r"вкрав.*акаунт",
            r"вкрали.*акаунт",
            r"вкраден.*акаунт",
            r"вкрав.*дані",
            r"вкрали.*дані",
            r"викраден.*дані",
            r"хтось.*увійшов.*акаунт",
            r"хтось.*змінив.*пароль",
            r"отримали доступ.*акаунт",
            r"скомпрометован.*пароль",
            r"угнали.*аккаунт",
            r"взломали.*аккаунт"
        ]
    ),
    (
        "critical_failure", 10,
        [
            r"втрата.*даних",
            r"зникли.*дані",
            r"система повністю недоступна",
            r"сервер не працює"
        ]
    ),
    (
        "financial_issue", 5,
        [
            r"не можу.*оплат",
            r"подвійне списання",
            r"повторне списання",
            r"списали.*двічі",
            r"кошти",
            r"гроші",
            r"платіж не пройшов",
            r"не списали.*кошти",
            r"не списали.*гроші",
            r"не списали.*платіж",
            r"оплата не пройшла",
            r"не пройшла.*оплата",
        ]
    ),
    (
        "blocked_functionality", 5,
        [
            r"не можу.*увійти",
            r"не вдається.*увійти",
            r"не працює.*основна функція",
            r"неможливо.*користуватися"
        ]
    ),
    (
        "urgency", 2,
        [
            r"терміново",
            r"невідкладно",
            r"негайно",
            r"потрібно швидко",
            r"потрібно терміново",
            r"потрібно негайно",
            r"зараз"
        ]
    ),
    (
        "duration", 2,
        [
            r"декілька днів",
            r"кілька днів",
            r"вже тиждень",
            r"тривалий час",
            r"довго",
            r"довгий час",
            r"тривало",
            r"тривала проблема",
            r"тривала помилка",
            r"тривала неполадка",
            r"тривала несправність",
            r"заїбало чекати"


        ]
    ),
    (
        "minor_issue", 1,
        [
            r"незначна помилка",
            r"незручність",
            r"дрібна проблема"
        ]
    )
]


def calculate_priority(title: str, text: str) -> dict:
    content = preprocess_text(f"{title} {text}")

    score = 0
    matched_rules = []

    for name, weight, patterns in RULES:
        if any(
            re.search(pattern, content)
            for pattern in patterns
        ):
            score += weight
            matched_rules.append(name)

    requires_review = False

    if score >= 10:
        priority = "critical"
    elif len(content.split()) < 3:
        priority = "medium"
        requires_review = True
    elif score >= 5:
        priority = "high"
    elif score >= 2:
        priority = "medium"
    else:
        priority = "low"

    return {
        "predicted_priority": priority,
        "priority_score": score,
        "matched_rules": matched_rules,
        "requires_review": requires_review
    }