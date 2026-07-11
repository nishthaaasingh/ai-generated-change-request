import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

AWS_REGION = os.getenv("AWS_REGION", "us-east-1")
MODEL_ID = os.getenv("MODEL_ID", "amazon.nova-lite-v1:0")

FRESHSERVICE_BASE_URL = os.getenv("FRESHSERVICE_BASE_URL")
FRESHSERVICE_API_KEY = os.getenv("FRESHSERVICE_API_KEY")
