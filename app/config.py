import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

AWS_REGION = os.getenv("AWS_REGION", "us-east-1")
MODEL_ID = os.getenv("MODEL_ID", "amazon.nova-lite-v1:0")

FRESHSERVICE_BASE_URL = os.getenv("FRESHSERVICE_BASE_URL")
FRESHSERVICE_API_KEY = os.getenv("FRESHSERVICE_API_KEY")
#FRESHSERVICE_COOKIE = os.getenv("FRESHSERVICE_COOKIE")
#FRESHSERVICE_CSRF_TOKEN = os.getenv("FRESHSERVICE_CSRF_TOKEN")
#FRESHSERVICE_COOKIE_2 = os.getenv("FRESHSERVICE_COOKIE_2")