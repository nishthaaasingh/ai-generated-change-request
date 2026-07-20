import re


def mask_text(text: str) -> str:

    if not text:
        return ""

    patterns = [

        # AWS Account ID
        (r"\b\d{12}\b", "[AWS_ACCOUNT_ID]"),

        # IPv4
        (r"\b(?:\d{1,3}\.){3}\d{1,3}\b", "[IP_ADDRESS]"),

        # Email
        (r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b", "[EMAIL]"),

        # EC2 Instance
        (r"\bi-[0-9a-f]{8,17}\b", "[EC2_INSTANCE]"),

        # URLs
        (r"https?://[^\s\"'>]+", "[URL]"),

        # Bearer Token
        (r"Bearer\s+[A-Za-z0-9\-._~+/]+=*", "Bearer [TOKEN]"),

        # AWS Access Key
        (r"AKIA[0-9A-Z]{16}", "[AWS_ACCESS_KEY]"),

        # Phone numbers (+91, 10-digit, with spaces or hyphens)
        (
            r"(?:\+?\d{1,3}[-\s]?)?(?:\d{10}|\d{5}[-\s]?\d{5})",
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
    ]

    for pattern, replacement in patterns:
        text = re.sub(pattern, replacement, text)

    return text