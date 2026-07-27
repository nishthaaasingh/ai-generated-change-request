import re

from app.utils.masking import mask_text


# Minimum combined characters of real content (description + conversation
# history, after cleaning) below which we consider a ticket "thin" — i.e.
# there isn't enough substance for the model to reliably ground a Change
# Request draft in, and it's likely to fall back on generic or
# subject-line-driven guesses instead.
MIN_SUBSTANTIVE_CONTENT_CHARS = 150


REPLY_FORWARD_PREFIX_RE = re.compile(
    r"^\s*(re|fwd|fw)\s*:\s*",
    flags=re.IGNORECASE,
)


def clean_subject(subject: str) -> str:
    """Strip leading Re:/Fwd:/FW: markers (possibly repeated, e.g.
    "Re: Fwd: Re: ...") from a ticket subject.

    Subjects on long-lived email-chain tickets are often inherited from
    an older, unrelated thread. Stripping the reply/forward markers
    doesn't remove that risk, but it at least stops the raw "Re:" noise
    from being treated as part of the actual title, and callers can use
    the presence of a stripped prefix as a signal that the subject may
    not describe *this* ticket's actual request.
    """

    if not subject:
        return ""

    cleaned = subject.strip()

    while True:
        new_cleaned = REPLY_FORWARD_PREFIX_RE.sub("", cleaned)
        if new_cleaned == cleaned:
            break
        cleaned = new_cleaned.strip()

    return cleaned


def subject_was_reply_or_forward(subject: str) -> bool:
    """True if the raw subject carried a Re:/Fwd:/FW: marker, meaning it
    was likely inherited from an older email thread rather than authored
    fresh for this ticket."""

    return bool(subject) and clean_subject(subject) != subject.strip()


def is_content_thin(description: str, conversation_text: str) -> bool:
    """True when the cleaned description + conversation history together
    don't contain much real content to ground a Change Request draft in."""

    combined_length = len(description or "") + len(conversation_text or "")
    return combined_length < MIN_SUBSTANTIVE_CONTENT_CHARS


SKIP_PHRASES = [

    # Freshservice acknowledgements
    "Thank you for reaching out",
    "Our team will attend",
    "Please do not reply",
    "Check your ticket status",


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

    body = re.split(
    r"\nRegards,|\nWarm Regards,|\nThanks,|\nThank you,",
    body,
    maxsplit=1,
    flags=re.IGNORECASE,
    )[0]

    # Remove excessive blank lines
    body = re.sub(r"\n{2,}", "\n", body)

    body = re.split(
    r"\nOn .*? wrote:",
    body,
    maxsplit=1,
    flags=re.DOTALL,
    )[0]

    # Normalize whitespace
    body = re.sub(r"[ \t]+", " ", body)
    body = re.sub(r"\n{3,}", "\n\n", body)



    return body.strip()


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

        if len(body.strip()) < 10:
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