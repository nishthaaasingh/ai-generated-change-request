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


def parse_ai_change(text: str) -> dict:
    sections = {
        heading: ""
        for heading in HEADINGS
    }

    if not text:
        return sections

    # Normalize Markdown heading formatting produced by some models.
    normalized_text = re.sub(
        r"^\s*#{1,6}\s*",
        "",
        text,
        flags=re.MULTILINE,
    )

    normalized_text = normalized_text.replace(
        "**",
        "",
    ).replace(
        "__",
        "",
    )

    heading_names = "|".join(
        re.escape(heading)
        for heading in HEADINGS
    )

    # Supports:
    #
    # Impact
    # Impact:
    # Impact: No downtime is expected.
    #
    # It does not match:
    #
    # Impact on performance is expected.
    pattern = re.compile(
        rf"^\s*"
        rf"({heading_names})"
        rf"\s*"
        rf"(?::\s*(.*))?"
        rf"\s*$",
        flags=re.IGNORECASE | re.MULTILINE,
    )

    canonical_names = {
        heading.lower(): heading
        for heading in HEADINGS
    }

    candidates = []

    for match in pattern.finditer(normalized_text):
        detected_name = (
            match.group(1)
            .strip()
            .lower()
        )

        candidates.append(
            {
                "heading": canonical_names[detected_name],
                "inline_content": (
                    match.group(2) or ""
                ).strip(),
                "match": match,
            }
        )

    if not candidates:
        return sections

    # Select headings only in the required order.
    selected = []
    candidate_index = 0

    for expected_heading in HEADINGS:
        while candidate_index < len(candidates):
            candidate = candidates[candidate_index]
            candidate_index += 1

            if candidate["heading"] == expected_heading:
                selected.append(candidate)
                break

    for index, candidate in enumerate(selected):
        heading = candidate["heading"]
        inline_content = candidate["inline_content"]

        content_start = candidate["match"].end()

        if index + 1 < len(selected):
            content_end = selected[index + 1]["match"].start()
        else:
            content_end = len(normalized_text)

        following_content = normalized_text[
            content_start:content_end
        ].strip()

        content_parts = []

        if inline_content:
            content_parts.append(inline_content)

        if following_content:
            content_parts.append(following_content)

        sections[heading] = "\n".join(
            content_parts
        ).strip()

    return sections