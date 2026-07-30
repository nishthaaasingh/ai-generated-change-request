import re


def mask_text(text: str) -> str:

    if not text:
        return ""

    patterns = [


        # Email
        (r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b", "[EMAIL]"),


        # Bearer Token
        (r"Bearer\s+[A-Za-z0-9\-._~+/]+=*", "Bearer [TOKEN]"),

        # AWS Access Key
        (r"AKIA[0-9A-Z]{16}", "[AWS_ACCESS_KEY]"),

        # Phone numbers (+91, 10-digit, with spaces or hyphens)
        (
            r"\+?\d{1,3}[-\s]?\d{10}\b|\b\d{10}\b",
            "[PHONE]"
        ),

        (
            r"arn:aws:[^\s]+",
            "[AWS_ARN]"
        ),

        (
            r"eyJ[A-Za-z0-9._-]+",
            "[JWT]"
        ),

        (
            r"\b\d{11}\b",
            "[USER_ID]"
        ),

        (
            r"\b(?:INC|SR|CHG|REQ|PRB|TASK)-\d+\b",
            "[TICKET]"
        ),

        (
            r"\b[a-z0-9]+(?:-[a-z0-9]+){3,}\b",
            "[HOSTNAME]"
        ),

        (
            r"\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b",
            "[UUID]"
        ),

            (
            r"\b[a-zA-Z0-9]{20,40}\b",
            "[API_KEY]"
        ),

    ]

    def mask_url(match):
        url = match.group(0)

        # Keep only the path
        m = re.match(r"https?://[^/]+(/.*)", url)
        if m:
            return m.group(1)

        return "[URL]"

    for pattern, replacement in patterns:
        text = re.sub(pattern, replacement, text)

    # Mask URLs while preserving only the path
    text = re.sub(
        r"https?://[^\s\"'>]+",
        mask_url,
        text,
    )

    # Mask passwords
    text = re.sub(
        r"(?i)\b(password|passwd|pwd|passcode)\b"
        r"(\s*[:=-]\s*)"
        r"([^\s,;]+)",
        r"\1\2[PASSWORD]",
        text,
    )

    return text