import re

from app.utils.masking import mask_text


SKIP_PHRASES = [
    # Freshservice acknowledgements
    "Thank you for reaching out",
    "Our team will attend",
    "Check your ticket status",

    # System-generated notes
    "First Agent -",

]


MERGE_ONLY_PATTERN = re.compile(
    r"^\s*(?:"
    r"Merged from ticket\s+\d+|"
    r"Ticket(?:\s+with\s+id)?\s+\d+\s+"
    r"(?:is|has\s+been)\s+merged"
    r"(?:\s+into\s+(?:this\s+ticket|ticket\s+\d+))?|"
    r"(?:has\s+been|is)\s+merged"
    r"(?:\s+into\s+(?:this\s+ticket|ticket\s+\d+))?|"
    r"merged\s+into\s+(?:this\s+ticket|ticket\s+\d+)"
    r")[\s.:-]*$",
    flags=re.IGNORECASE,
)


EMAIL_BOUNDARY_PATTERN = re.compile(
    r"^(?:"
    r"From\s*:|"
    r"On\s+.+?\s+wrote\s*:|"
    r"-{2,}\s*Original Message\s*-{2,}|"
    r"-{2,}\s*Forwarded message\s*-{2,}"
    r")",
    flags=re.IGNORECASE,
)

DISCLAIMER_START_PHRASES = [
    "This email and any attachments",
    "This message and any attachments",
    "This communication is confidential",
    "The information contained in this email",
    "This email may contain confidential",
    "If you are not the intended recipient",
    "If you have received this email in error",
    "Please consider the environment before printing",
    "If you wish to stop receiving notifications",
    "Please do not reply to this automated",
]

SIGN_OFF_PATTERN = re.compile(
    r"^\s*(?:"
    r"Regards|"
    r"Warm Regards|"
    r"Best Regards|"
    r"Thanks|"
    r"Thank you|"
    r"Rgds"
    r")\s*[,.-]?\s*$",
    flags=re.IGNORECASE,
)


def plain_email_line(line: str) -> str:
    """
    Remove quote and Markdown formatting for line classification.
    The original content is not modified.
    """
    line = re.sub(
        r"^\s*(?:>\s*)+",
        "",
        line,
    )

    line = re.sub(
        r"[*_`]",
        "",
        line,
    )

    return line.strip()


def is_email_boundary(line: str) -> bool:
    """
    Check whether a line begins a previous or forwarded email.
    """
    return bool(
        EMAIL_BOUNDARY_PATTERN.match(
            plain_email_line(line)
        )
    )


def is_merge_only_message(body: str) -> bool:
    """
    Return True only when the message contains merge metadata
    and no additional useful information.
    """
    if not body:
        return False

    return bool(
        MERGE_ONLY_PATTERN.fullmatch(
            body.strip()
        )
    )

def is_empty_alert_or_merge_shell(body: str) -> bool:
    """
    Return True when a message contains only merge metadata,
    empty alert counters, resolution counters or auto-close metadata.

    A merged ticket containing actual alert or technical information
    will be retained.
    """
    if not body:
        return True

    remaining = body

    # Remove singular merge reference.
    remaining = re.sub(
        r"Merged from ticket\s+\d+",
        "",
        remaining,
        flags=re.IGNORECASE,
    )

    # Remove singular/plural merged-ticket system messages.
    remaining = re.sub(
        r"Ticket\s+with\s+ids?\s+"
        r"[\d,\s]+(?:and\s+\d+)?\s+"
        r"(?:is|are)\s+merged\s+into\s+this\s+ticket\.?",
        "",
        remaining,
        flags=re.IGNORECASE,
    )

    # Remove empty Alertmanager counters.
    remaining = re.sub(
        r"\d+\s+alerts?\s+for",
        "",
        remaining,
        flags=re.IGNORECASE,
    )

    # Remove resolution counters such as [1] Resolved.
    remaining = re.sub(
        r"\[\d+\]\s+Resolved",
        "",
        remaining,
        flags=re.IGNORECASE,
    )

    # Remove auto-close system metadata.
    remaining = re.sub(
        r"Auto closed,\s*parent ticket url is\s+\S+",
        "",
        remaining,
        flags=re.IGNORECASE,
    )

    # Determine whether anything meaningful remains.
    meaningful_content = re.sub(
        r"[\s\-_=+.:,;/\\]+",
        "",
        remaining,
    )

    return not meaningful_content


def clean_subject(subject: str) -> str:
    """
    Clean and mask sensitive information in the ticket subject.
    """
    if not subject:
        return ""

    subject = re.sub(
        r"INC-\d+",
        "[TICKET]",
        subject,
        flags=re.IGNORECASE,
    )

    subject = mask_text(subject)

    subject = re.sub(
        r"\s+",
        " ",
        subject,
    )

    return subject.strip()


def subject_was_reply_or_forward(subject: str) -> bool:
    """
    Check whether the original subject came from a reply or
    forwarded email chain.
    """
    if not subject:
        return False

    return bool(
        re.match(
            r"^\s*(?:(?:re|fw|fwd)\s*:\s*)+",
            subject,
            flags=re.IGNORECASE,
        )
    )


def is_content_thin(
    description: str,
    conversations: str,
) -> bool:
    """
    Return True when the description and conversations contain
    very little meaningful information.
    """
    combined_content = " ".join(
        part.strip()
        for part in (description, conversations)
        if part and part.strip()
    )

    if not combined_content:
        return True

    meaningful_words = re.findall(
        r"\b[A-Za-z0-9][A-Za-z0-9_-]*\b",
        combined_content,
    )

    return len(meaningful_words) < 20


def remove_quote_prefixes(body: str) -> str:
    """
    Remove leading > and >> markers while retaining all quoted content.
    """
    return re.sub(
        r"^[ \t]*(?:>[ \t]*)+",
        "",
        body,
        flags=re.MULTILINE,
    )


def remove_recipient_headers(body: str) -> str:
    """
    Remove embedded To, Cc and Subject headers.

    From and Sent headers are retained because they provide useful
    ownership and timeline context.
    """
    output = []
    skipping_recipients = False

    for line in body.splitlines():
        plain_line = plain_email_line(line)

        if re.match(
            r"^(?:To|Cc)\s*:",
            plain_line,
            flags=re.IGNORECASE,
        ):
            skipping_recipients = True
            continue

        if skipping_recipients:
            if re.match(
                r"^(?:To|Cc)\s*:",
                plain_line,
                flags=re.IGNORECASE,
            ):
                continue

            if re.match(
                r"^(?:From|Sent|Date)\s*:",
                plain_line,
                flags=re.IGNORECASE,
            ):
                skipping_recipients = False
                output.append(line)
                continue

            if re.match(
                r"^Subject\s*:",
                plain_line,
                flags=re.IGNORECASE,
            ):
                skipping_recipients = False
                continue

            if not plain_line:
                skipping_recipients = False
                output.append("")
                continue

            # Wrapped recipient-list line.
            continue

        # The main ticket subject is supplied separately.
        if re.match(
            r"^Subject\s*:",
            plain_line,
            flags=re.IGNORECASE,
        ):
            continue

        output.append(line)

    return "\n".join(output)


def remove_disclaimer_blocks(body: str) -> str:
    """
    Remove disclaimer text while preserving useful content that appears
    after the disclaimer.
    """
    output = []
    skipping_disclaimer = False

    disclaimer_end_phrases = [
        "thank you for your cooperation",
        "please consider the environment before printing",
    ]

    for line in body.splitlines():
        plain_line = plain_email_line(line)

        if not skipping_disclaimer and any(
            phrase.lower() in plain_line.lower()
            for phrase in DISCLAIMER_START_PHRASES
        ):
            skipping_disclaimer = True
            continue

        if skipping_disclaimer:
            # A new quoted email always ends the disclaimer.
            if is_email_boundary(line):
                skipping_disclaimer = False
                output.append(line)
                continue

            # Recognize the written end of the disclaimer.
            if any(
                phrase in plain_line.lower()
                for phrase in disclaimer_end_phrases
            ):
                skipping_disclaimer = False
                continue

            # Recognize decorative disclaimer separators.
            if re.fullmatch(
                r"[\s_+\-=*]{8,}",
                plain_line,
            ):
                skipping_disclaimer = False
                continue

            continue

        # Remove standalone decorative separators.
        if re.fullmatch(
            r"[\s_+\-=*]{8,}",
            plain_line,
        ):
            continue

        output.append(line)

    return "\n".join(output)

def remove_signature_blocks(body: str) -> str:
    """
    Remove email signatures after a sign-off.

    If another quoted email starts after the signature, that previous
    email and everything following it are retained.
    """
    output = []
    skipping_signature = False

    for line in body.splitlines():
        plain_line = plain_email_line(line)

        if skipping_signature:
            if is_email_boundary(line):
                skipping_signature = False
                output.append(line)

            continue

        if SIGN_OFF_PATTERN.fullmatch(plain_line):
            skipping_signature = True
            continue

        output.append(line)

    return "\n".join(output)


def remove_images_and_contact_lines(body: str) -> str:
    """
    Remove image placeholders, signature contact details, standalone
    website links and common corporate address lines.
    """
    output = []

    for line in body.splitlines():
        plain_line = plain_email_line(line)

        if re.fullmatch(
            r"\[image(?:\s*:\s*[^\]]*)?\]",
            plain_line,
            flags=re.IGNORECASE,
        ):
            continue

        if re.match(
            r"^(?:Website|Mobile|Phone|Tel|Telephone)\s*:",
            plain_line,
            flags=re.IGNORECASE,
        ):
            continue


        # Remove common signature address lines.
        if (
            re.search(
                r"\b(?:floor|business park|road|street|avenue)\b",
                plain_line,
                flags=re.IGNORECASE,
            )
            and re.search(
                r"\b(?:"
                r"india|bengaluru|mumbai|delhi|noida|gurgaon|"
                r"gurugram|chennai|kolkata|hyderabad|pune"
                r")\b",
                plain_line,
                flags=re.IGNORECASE,
            )
        ):
            continue

        output.append(line)

    return "\n".join(output)


def remove_teams_invitation_details(body: str) -> str:
    """
    Remove Microsoft Teams joining details, meeting credentials
    and invitation boilerplate.
    """
    output = []
    skipping_teams_block = False

    for line in body.splitlines():
        plain_line = plain_email_line(line)

        if re.fullmatch(
            r"Microsoft Teams meeting",
            plain_line,
            flags=re.IGNORECASE,
        ):
            skipping_teams_block = True
            continue

        if skipping_teams_block:
            # Preserve the next email if the invitation is followed
            # by quoted history.
            if is_email_boundary(line):
                skipping_teams_block = False
                output.append(line)
                continue

            # End of Teams invitation block.
            if re.fullmatch(
                r"_{10,}|-{10,}",
                plain_line,
            ):
                skipping_teams_block = False

            continue

        if re.match(
            r"^(?:"
            r"Join|"
            r"Meeting ID|"
            r"Passcode|"
            r"Need help\?|"
            r"For organizers|"
            r"Meeting options"
            r")\s*:?",
            plain_line,
            flags=re.IGNORECASE,
        ):
            continue

        output.append(line)

    return "\n".join(output)


def split_email_segments(body: str) -> list[str]:
    """
    Split nested email history into individual messages.
    """
    if not body:
        return []

    segments = []
    current_segment = []

    for line in body.splitlines():
        if is_email_boundary(line) and current_segment:
            segment = "\n".join(
                current_segment
            ).strip()

            if segment:
                segments.append(segment)

            current_segment = []

        current_segment.append(line)

    if current_segment:
        segment = "\n".join(
            current_segment
        ).strip()

        if segment:
            segments.append(segment)

    return segments


def normalize_segment_for_deduplication(
    segment: str,
) -> str:
    """
    Normalize formatting differences before exact comparison.

    Technical words, values, dates and numbers are retained.
    """
    normalized = segment.lower()

    normalized = re.sub(
        r"[*_`]",
        "",
        normalized,
    )

    normalized = re.sub(
        r"\s+",
        " ",
        normalized,
    )

    return normalized.strip()


def deduplicate_email_segments(
    body: str,
    seen_segments: set[str] | None = None,
) -> str:
    """
    Remove repeated copies of complete email messages.

    Only normalized exact duplicates are removed. Similar messages
    containing different information are retained.
    """
    if not body:
        return ""

    if seen_segments is None:
        seen_segments = set()

    unique_segments = []

    for segment in split_email_segments(body):
        normalized = (
            normalize_segment_for_deduplication(
                segment
            )
        )

        if not normalized:
            continue

        if normalized in seen_segments:
            continue

        seen_segments.add(normalized)
        unique_segments.append(
            segment.strip()
        )

    return "\n\n".join(unique_segments)



def clean_conversation(body: str) -> str:
    """
    Clean email and system-generated content while preserving all
    unique technical and business information.
    """
    if not body:
        return ""

    # Remove email quote characters but retain quoted content.
    body = remove_quote_prefixes(body)

    # Remove repeated email metadata and boilerplate.
    body = remove_quote_prefixes(body)
    body = remove_recipient_headers(body)
    body = remove_teams_invitation_details(body)
    body = remove_disclaimer_blocks(body)
    body = remove_signature_blocks(body)
    body = remove_images_and_contact_lines(body)

    # Remove child-ticket URL while preserving message content.
    body = re.sub(
        r"Child ticket url is\s+https?://\S+",
        "",
        body,
        flags=re.IGNORECASE,
    )

    # Preserve "Merged from ticket 12345" because it may provide
    # useful context and traceability.

    # Remove alert-subject formatting.
    body = re.sub(
        r"Subject:\s*\[FIRING:.*?\)",
        "",
        body,
        flags=re.IGNORECASE,
    )

    # Mask incident numbers.
    body = re.sub(
        r"INC-\d+",
        "[TICKET]",
        body,
        flags=re.IGNORECASE,
    )

    # Remove the Description label while retaining its content.
    body = re.sub(
        r"Description:\s*",
        "",
        body,
        flags=re.IGNORECASE,
    )

    # Remove Alertmanager formatting.
    body = re.sub(
        r"\d+\s+alert\s+for",
        "",
        body,
        flags=re.IGNORECASE,
    )

    body = re.sub(
        r"\[\d+\]\s+Firing",
        "",
        body,
        flags=re.IGNORECASE,
    )

    body = re.sub(
        r"Sent by Alertmanager",
        "",
        body,
        flags=re.IGNORECASE,
    )

    body = re.sub(
        r"View in Alertmanager",
        "",
        body,
        flags=re.IGNORECASE,
    )

    # Remove alert metadata block.
    body = re.sub(
        r"Labels.*?Source",
        "",
        body,
        flags=re.IGNORECASE | re.DOTALL,
    )

    # Remove alertname metadata line.
    body = re.sub(
        r"^.*alertname=.*$",
        "",
        body,
        flags=re.IGNORECASE | re.MULTILINE,
    )

    # Normalize spaces without removing complete content.
    body = re.sub(
        r"[ \t]+",
        " ",
        body,
    )

    # Limit excessive blank lines.
    body = re.sub(
        r"\n{3,}",
        "\n\n",
        body,
    )

    return body.strip()


def clean_monitoring_email(text: str) -> str:
    if not text:
        return ""

    # Remove New Relic footer
    patterns = [
        r"Acknowledge.*?Go to issue",
        r"----\s*Tags\s*----.*",
        r"This notification was sent via.*",
        r"Edit this workflow.*",
        r"New Relic,.*",
        r"Unsubscribe.*",
        r"Email Preferences.*",
    ]

    for pattern in patterns:
        text = re.sub(
            pattern,
            "",
            text,
            flags=re.IGNORECASE | re.DOTALL,
        )

    # Remove multiple blank lines
    text = re.sub(r"\n{3,}", "\n\n", text)

    return text.strip()

def prepare_ticket_description(
    description: str,
    seen_segments: set[str] | None = None,
) -> str:
    """
    Clean, mask and deduplicate the complete ticket description.
    """
    if not description:
        return ""

    description = clean_conversation(
        description
    )

    description = mask_text(
        description
    )

    description = deduplicate_email_segments(
        description,
        seen_segments,
    )

    description = clean_monitoring_email(description)

    return description


def prepare_conversations(
    conversations,
    seen_segments: set[str] | None = None,
) -> str:
    """
    Clean, mask, deduplicate and combine useful conversations.
    """
    seen_conversations = set()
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

        # Skip only a merge system message with no other content.
        if is_merge_only_message(body):
            continue

        if is_empty_alert_or_merge_shell(body):
            continue

        body = mask_text(body)

        # Remove email messages already retained from the description
        # or earlier conversations.
        body = deduplicate_email_segments(
            body,
            seen_segments,
        )

        if not body:
            continue

        if len(body.strip()) < 10:
            continue

        # Preserve existing boilerplate rules.
        if any(
            phrase.lower() in body.lower()
            for phrase in SKIP_PHRASES
        ):
            continue

        normalized_body = (
            normalize_segment_for_deduplication(
                body
            )
        )

        if normalized_body in seen_conversations:
            continue

        seen_conversations.add(
            normalized_body
        )

        parts.append(
            body.strip()
        )

    print(
        "\n========== CLEANED CONVERSATIONS =========="
    )

    for index, part in enumerate(parts, 1):
        print(f"\nConversation {index}")
        print(part)

    print(
        f"\nTotal useful conversations: {len(parts)}"
    )

    print(
        "==========================================="
    )

    return "\n\n".join(parts)