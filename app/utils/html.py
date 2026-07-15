import html as html_lib
import re


def html(text: str):

    if not text:
        return ""

    # Escape HTML
    text = html_lib.escape(text, quote=False)

    # Remove markdown bold
    text = text.replace("**", "")

    # Remove markdown headings
    text = re.sub(r"#{1,6}\s*", "", text)

    # Remove separators
    text = re.sub(
        r"-{5,}",
        "",
        text
    )

    lines = text.split("\n")

    output = []

    in_list = False

    for line in lines:

        line = line.strip()

        if not line:
            continue

        # bullets
        if line.startswith("-"):
            if not in_list:
                output.append("<ul>")
                in_list = True

            output.append(
                f"<li>{line[1:].strip()}</li>"
            )

        # numbered list
        elif re.match(r"^\d+\.", line):

            if not in_list:
                output.append("<ol>")
                in_list = True

            item = re.sub(
                r"^\d+\.\s*",
                "",
                line
            )

            output.append(
                f"<li>{item}</li>"
            )

        else:

            if in_list:
                output.append("</ul></ol>")
                in_list = False

            output.append(
                f"<p>{line}</p>"
            )


    if in_list:
        output.append("</ul></ol>")


    return "".join(output)