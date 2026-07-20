import re


HEADINGS = [
    "Change Subject",
    "Change Description",
    "Reason for Change",
    "Impact",
    "Rollout Plan",
    "Rollback Plan",
    "Validation & Testing",
]


def parse_ai_change(text: str):

    sections = {}

    # Build regex that matches any heading
    heading_pattern = "|".join(re.escape(h) for h in HEADINGS)

    pattern = re.compile(
        rf"^\s*(?:#+\s*)?({heading_pattern})\s*$",
        re.IGNORECASE | re.MULTILINE,
    )

    matches = list(pattern.finditer(text))

    if not matches:
        return {heading: "" for heading in HEADINGS}

    for i, match in enumerate(matches):

        heading = match.group(1)

        start = match.end()

        if i + 1 < len(matches):
            end = matches[i + 1].start()
        else:
            end = len(text)

        sections[heading] = text[start:end].strip()

    # Ensure every heading exists
    for heading in HEADINGS:
        sections.setdefault(heading, "")

    return sections