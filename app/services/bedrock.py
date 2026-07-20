import boto3

from app.config import AWS_REGION, MODEL_ID


class BedrockClient:

    def __init__(self):
        self.client = boto3.client(
            service_name="bedrock-runtime",
            region_name=AWS_REGION
        )

    def generate_change_request(self, prompt: str):

        response = self.client.converse(
            modelId=MODEL_ID,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "text": prompt
                        }
                    ]
                }
            ]
        )

        text = response["output"]["message"]["content"][0]["text"]

        # Bedrock's Converse API reports real token usage for this call —
        # surface it so it can be logged accurately instead of guessed.
        usage = response.get("usage", {})

        return {
            "text": text,
            "input_tokens": usage.get("inputTokens"),
            "output_tokens": usage.get("outputTokens"),
        }