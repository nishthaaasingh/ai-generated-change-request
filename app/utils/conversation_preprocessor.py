import re

from app.utils.masking import mask_text


SKIP_PHRASES = [

    # Freshservice acknowledgements
    "Thank you for reaching out",
    "Our team will attend",
    "Please do not reply",
    "Check your ticket status",

    # Email signatures
    "Regards",
    "Warm Regards",
    "Cloud Operations Engineer",

    # Merge/System notes
    "has been merged",
    "merged into",
    "First Agent -",

    # AWS footer
    "If you wish to stop receiving notifications",
    "AWS Management Console",

]


def clean_conversation(body: str) -> str:

    if not body:
        return ""

    # Remove child ticket references
    body = re.sub(
        r"Child ticket url is\s+https?://\S+",
        "",
        body,
        flags=re.IGNORECASE,
    )

    # Remove merged ticket references
    body = re.sub(
        r"Merged from ticket\s+\d+",
        "",
        body,
        flags=re.IGNORECASE,
    )

    # Remove alert subject
    body = re.sub(
        r"Subject:\s*\[FIRING:.*?\)",
        "",
        body,
        flags=re.IGNORECASE,
    )

    body = re.sub(
        r"INC-\d+",
        "[TICKET]",
        body,
        flags=re.IGNORECASE,
    )

    # Remove "Description:"
    body = re.sub(
        r"Description:\s*",
        "",
        body,
        flags=re.IGNORECASE,
    )

    # Remove "1 alert for"
    body = re.sub(
        r"\d+\s+alert\s+for",
        "",
        body,
        flags=re.IGNORECASE,
    )

    # Remove "[1] Firing"
    body = re.sub(
        r"\[\d+\]\s+Firing",
        "",
        body,
        flags=re.IGNORECASE,
    )

    # Remove Alertmanager footer
    body = re.sub(
        r"Sent by Alertmanager",
        "",
        body,
        flags=re.IGNORECASE,
    )

    # Remove Alertmanager link
    body = re.sub(
        r"View in Alertmanager",
        "",
        body,
        flags=re.IGNORECASE,
    )

    # Remove Labels → Source block
    body = re.sub(
        r"Labels.*?Source",
        "",
        body,
        flags=re.IGNORECASE | re.DOTALL,
    )

    # Remove alertname metadata
    body = re.sub(
        r"alertname=.*",
        "",
        body,
        flags=re.IGNORECASE,
    )

    body = re.sub(
        r"https?://\S+",
        "",
        body,
    )

    # Remove excessive blank lines
    body = re.sub(r"\n{2,}", "\n", body)

    # Normalize whitespace
    body = re.sub(r"\s+", " ", body).strip()

    return body


def prepare_ticket_description(description: str) -> str:
    if not description:
        return ""

    description = clean_conversation(description)

    description = mask_text(description)

    return description

def prepare_conversations(conversations):

    seen = set()
    parts = []

    for conv in conversations:

        body = (
            conv.get("body_text")
            or conv.get("body")
            or ""
        )

        body = clean_conversation(body)

        if not body:
            continue

        if len(body) < 25:
            continue

        if any(
            phrase.lower() in body.lower()
            for phrase in SKIP_PHRASES
        ):
            continue

        if body in seen:
            continue

        seen.add(body)
        parts.append(body)

    print("\n========== CLEANED CONVERSATIONS ==========")

    for i, part in enumerate(parts, 1):
        print(f"\nConversation {i}")
        print(part)

    print(f"\nTotal useful conversations: {len(parts)}")
    print("===========================================")

    return "\n\n".join(parts)