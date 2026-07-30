import os
import secrets
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

AWS_REGION = os.getenv("AWS_REGION")
MODEL_ID = os.getenv("MODEL_ID")
COMPRESSION_MODEL_ID = os.getenv(
    "COMPRESSION_MODEL_ID",
    "amazon.nova-micro-v1:0",
)

COMPRESSION_THRESHOLD_TOKENS = int(
    os.getenv(
        "COMPRESSION_THRESHOLD_TOKENS",
        "20000",
    )
)

COMPRESSION_MAX_OUTPUT_TOKENS = int(
    os.getenv(
        "COMPRESSION_MAX_OUTPUT_TOKENS",
        "8000",
    )
)

FRESHSERVICE_BASE_URL = os.getenv("FRESHSERVICE_BASE_URL")
FRESHSERVICE_API_KEY = os.getenv("FRESHSERVICE_API_KEY")

# -----------------------------------------------------------------
# Auth
# -----------------------------------------------------------------
# SECRET_KEY signs login session tokens. Set it in .env so tokens
# survive a backend restart; if it's missing we generate a random
# one at startup so the app still runs, but every existing session
# is invalidated whenever that happens.
SECRET_KEY = os.getenv("SECRET_KEY") or secrets.token_hex(32)

ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD_HASH = os.getenv("ADMIN_PASSWORD_HASH")
ADMIN_PASSWORD_SALT = os.getenv("ADMIN_PASSWORD_SALT")