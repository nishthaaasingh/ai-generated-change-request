import re


def parse_ai_change(text: str):

    headings = [
        "Reason for Change",
        "Impact",
        "Rollout Plan",
        "Rollback Plan",
        "Validation & Testing"
    ]

    sections = {}

    for i, heading in enumerate(headings):

        start = re.search(
            rf"#+\s*{re.escape(heading)}",
            text
        )

        if not start:
            sections[heading] = ""
            continue

        start_index = start.end()

        if i < len(headings) - 1:

            end = re.search(
                rf"#+\s*{re.escape(headings[i + 1])}",
                text[start_index:]
            )

            if end:
                end_index = start_index + end.start()
            else:
                end_index = len(text)

        else:
            end_index = len(text)

        sections[heading] = (
            text[start_index:end_index]
            .strip()
        )

    return sections