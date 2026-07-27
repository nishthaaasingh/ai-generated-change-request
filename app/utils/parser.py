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

    for i, heading in enumerate(HEADINGS):
        next_heading = HEADINGS[i + 1] if i < len(HEADINGS) - 1 else None

        if next_heading:
            pattern = (
                rf"{re.escape(heading)}\s*:?\s*"
                rf"(.*?)"
                rf"(?={re.escape(next_heading)}\s*:?)"
            )
        else:
            pattern = rf"{re.escape(heading)}\s*:?\s*(.*)"

        match = re.search(pattern, text, re.DOTALL | re.IGNORECASE)
        sections[heading] = match.group(1).strip() if match else ""

    return sections