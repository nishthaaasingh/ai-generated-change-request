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

        return response["output"]["message"]["content"][0]["text"]