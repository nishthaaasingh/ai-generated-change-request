import boto3
from botocore.exceptions import ClientError

from app.config import (
    AWS_REGION,
    MODEL_ID,
    COMPRESSION_MODEL_ID,
    COMPRESSION_MAX_OUTPUT_TOKENS,
)


COMPRESSION_PROMPT = """
Convert the following cleaned service-ticket content into a compact factual
ledger for generating an ITIL Change Request.

Preserve every unique factual detail that could affect the Change Request,
including:

- Exact API names, endpoints and routes
- Exact service, component and resource names
- Configuration values, numbers and thresholds
- Requested changes
- Decisions and approvals
- Dates and timelines
- Later corrections or reversals
- Implementation instructions
- Commands
- Environments
- Risks and expected impact
- Rollback information
- Validation and testing information
- Unresolved questions
- References to unavailable attachments

Remove only:

- Exact repetition
- Repeated reminders containing no new information
- Greetings
- Signatures
- Recipient lists
- Email formatting
- Disclaimers
- Meeting boilerplate

Do not invent information.
Do not omit technical details.
Do not replace exact API names or endpoints with generic phrases.
When information conflicts, preserve both versions and their timeline.

Return the following sections:

REQUESTED CHANGE
AFFECTED APIS AND RESOURCES
DECISIONS AND APPROVALS
TECHNICAL DETAILS
TIMELINE AND CORRECTIONS
RISKS AND IMPACT
ROLLOUT INFORMATION
ROLLBACK INFORMATION
VALIDATION INFORMATION
OPEN QUESTIONS

Cleaned ticket content:

{content}
"""


class BedrockClient:

    def __init__(self):
        self.client = boto3.client(
            service_name="bedrock-runtime",
            region_name=AWS_REGION,
        )

    @staticmethod
    def _build_messages(text: str) -> list[dict]:
        return [
            {
                "role": "user",
                "content": [
                    {
                        "text": text,
                    }
                ],
            }
        ]

    def count_tokens(
        self,
        text: str,
        model_id: str = COMPRESSION_MODEL_ID,
    ) -> int:
        """
        Count tokens without running inference.

        Nova Micro is used for threshold counting because it is also
        the compression model.
        """
        if not text:
            return 0

        messages = self._build_messages(text)

        try:
            response = self.client.count_tokens(
                modelId=model_id,
                input={
                    "converse": {
                        "messages": messages,
                    }
                },
            )

            return response["inputTokens"]

        except ClientError as error:
            # Keep generation available if CountTokens permission or
            # model support is temporarily unavailable.
            print(
                "\n===== TOKEN COUNT WARNING ====="
            )
            print(
                "Bedrock CountTokens failed. "
                "Using a character-based estimate."
            )
            print(str(error))
            print(
                "===============================\n"
            )

            return max(
                1,
                len(text) // 2.5,
            )

    def compress_ticket(
        self,
        content: str,
    ) -> dict:
        """
        Compress an oversized cleaned ticket using Amazon Nova Micro.
        """
        if not content:
            return {
                "text": "",
                "input_tokens": 0,
                "output_tokens": 0,
            }

        prompt = COMPRESSION_PROMPT.format(
            content=content,
        )

        response = self.client.converse(
            modelId=COMPRESSION_MODEL_ID,
            messages=self._build_messages(prompt),
            inferenceConfig={
                "maxTokens": (
                    COMPRESSION_MAX_OUTPUT_TOKENS
                ),
                "temperature": 0,
            },
        )

        text = (
            response["output"]
            ["message"]
            ["content"][0]
            ["text"]
        )

        usage = response.get(
            "usage",
            {},
        )

        return {
            "text": text,
            "input_tokens": usage.get(
                "inputTokens",
                0,
            ),
            "output_tokens": usage.get(
                "outputTokens",
                0,
            ),
        }

    def generate_change_request(
        self,
        prompt: str,
    ) -> dict:
        """
        Generate the final Change Request using the existing model.
        """
        response = self.client.converse(
            modelId=MODEL_ID,
            messages=self._build_messages(prompt),
        )

        text = (
            response["output"]
            ["message"]
            ["content"][0]
            ["text"]
        )

        usage = response.get(
            "usage",
            {},
        )

        return {
            "text": text,
            "input_tokens": usage.get(
                "inputTokens",
                0,
            ),
            "output_tokens": usage.get(
                "outputTokens",
                0,
            ),
        }