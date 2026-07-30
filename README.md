AI-Assisted Change Request Creation

Generate ITIL-compliant Change Requests from Freshservice Service Requests using Amazon Bedrock AI.

Overview

AI-Assisted Change Request Creation is an intelligent automation tool that streamlines the creation of production Change Requests with generative AI.

Instead of manually drafting Change Requests from lengthy Freshservice tickets and email conversations, the application analyzes the complete Service Request, understands the implementation context, and generates a professional, CAB-ready Change Request.

The application retrieves the complete ticket description and conversation history, removes repetitive email and alert noise, masks sensitive information, compresses exceptionally large tickets when necessary, and generates an editable Change Request using Amazon Bedrock. Engineers retain full control through review and editing before the final Change Request is submitted to Freshservice.

Problem statement

Preparing Change Requests is often repetitive and time consuming. Engineers typically need to:

Read lengthy Service Requests

Analyze multiple conversation and email threads

Separate useful details from signatures, disclaimers and repeated alerts

Understand the actual implementation request

Draft rollout, rollback and validation plans

Create the final Change Request in Freshservice

Long email chains can make this process expensive in both engineering time and AI token usage. This project automates the workflow while keeping the engineer responsible for final review and submission.

Key features

Retrieves Freshservice tickets and their complete conversation history

Preserves useful information from merged tickets and quoted email chains

Removes repeated To/Cc lists, signatures, disclaimers, meeting details and empty alert shells

Deduplicates email segments across the description and conversations

Preserves named APIs, endpoint paths, routes, services and configuration values

Masks emails, phone numbers, tokens, AWS identifiers and other sensitive data

Counts or estimates cleaned input tokens before generation

Uses threshold-based compression for oversized tickets

Generates seven structured Change Request sections

Presents an editable review screen before submission

Creates Freshservice changes and optional CAB approval groups

Stores generation logs, duration, model and token usage in SQLite

Uses signed, time-limited authentication tokens

Processing flow

flowchart TD
    A["Freshservice ticket ID"] --> B["Fetch ticket and conversations"]
    B --> C["Read complete description and email history"]
    C --> D["Clean boilerplate and repeated metadata"]
    D --> E["Mask sensitive information"]
    E --> F["Deduplicate email segments"]
    F --> G["Count cleaned input tokens"]
    G --> H{"Above compression threshold?"}
    H -->|No| I["Use complete cleaned content"]
    H -->|Yes| J["Compress with Amazon Nova Micro"]
    J --> K["Structured factual ledger"]
    I --> L["Build final prompt"]
    K --> L
    L --> M["Generate with Amazon Nova Lite"]
    M --> N["Parse seven CR sections"]
    N --> O["Editable AI preview"]
    O --> P["Create Freshservice Change Request"]

Generated sections

The final draft contains:

Change Subject

Change Description

Reason for Change

Impact

Rollout Plan

Rollback Plan

Validation & Testing

Planning fields such as service, non-production testing status and planned dates remain editable before submission.

Prompt engineering

The generation prompt has been iteratively improved to:

Use the complete cleaned description and conversation history

Prefer the latest clarification when messages conflict

Avoid being misled by inherited Re: and Fwd: subjects

Preserve named APIs, endpoint paths, services and configuration values

Avoid replacing explicit resource lists with generic phrases

Avoid fabricating infrastructure-specific details

Produce concise, professional ITIL documentation

Generate realistic rollout, rollback and validation guidance

The response parser supports headings placed on separate lines or inline with their content.

Token optimization

The preprocessing pipeline reduces token usage without intentionally discarding unique ticket details.

Deterministic preprocessing

Before invoking an AI model, the application:

Removes repeated To, Cc and embedded Subject headers

Removes quote markers while retaining quoted content

Removes email signatures, corporate addresses and image placeholders

Removes Microsoft Teams invitation details and credentials

Removes legal disclaimers while preserving content that follows them

Removes empty merge notifications and resolved alert shells

Retains merged tickets containing real technical information

Deduplicates normalized email messages across the description and conversations

Threshold-based compression

Cleaned tickets below the configured threshold are sent to the final model without AI compression.

Oversized tickets are first passed to Amazon Nova Micro, which produces a factual ledger that preserves:

API names and endpoint paths

Services, components and resources

Configuration values and thresholds

Decisions, approvals and corrections

Rollout, rollback and validation information

Risks, impact and unresolved questions

An observed high-volume alert ticket was reduced from 38,477 combined input tokens to 2,801 input tokens after improving deterministic filtering. Results vary according to ticket content.

Architecture

Backend

Python

FastAPI

Freshservice REST API

Amazon Bedrock Converse API

Amazon Nova Micro for exceptional-ticket compression

Amazon Nova Lite for final Change Request generation

SQLite for generation logs

Boto3 for AWS integration

Pydantic for request validation

itsdangerous for signed session tokens

Frontend

React

Vite

Material UI

Axios

React Hooks

Project structure

.
├── app
│   ├── main.py
│   ├── auth.py
│   ├── config.py
│   ├── db.py
│   ├── defaults.py
│   ├── models
│   ├── prompts
│   │   └── prompt.py
│   ├── services
│   │   ├── bedrock.py
│   │   ├── change_service.py
│   │   └── freshservice.py
│   └── utils
│       ├── conversation_preprocessor.py
│       ├── masking.py
│       ├── parser.py
│       └── html.py
├── docs
│   ├── architecture.md
│   ├── deployment.md
│   ├── model-card.md
│   ├── security.md
│   ├── user-guide.md
│   └── images
├── frontend
│   ├── src
│   └── package.json
├── Prompt_history.md
├── requirements.txt
└── README.md

## Documentation

Detailed documentation is available in the `docs/` directory:

- [System Architecture](docs/architecture.md)
- [User Guide](docs/user-guide.md)
- [Model Card](docs/model-card.md)
- [Security and Compliance](docs/security.md)
- [Deployment Guide](docs/deployment.md)

Prerequisites

Python 3.12 or later

Node.js and npm

An AWS account with Amazon Bedrock access

Access to Amazon Nova Micro and the configured final model

A Freshservice account and API key

The AWS identity used by the backend should allow:

bedrock:InvokeModel
bedrock:CountTokens

If the configured model does not support the Bedrock CountTokens operation, the application falls back to a conservative character-based estimate.

Environment configuration

Create a .env file in the project root:

AWS_REGION=ap-south-1

# Final Change Request model
MODEL_ID=amazon.nova-lite-v1:0

# Exceptional-ticket compression
COMPRESSION_MODEL_ID=amazon.nova-micro-v1:0
COMPRESSION_THRESHOLD_TOKENS=20000
COMPRESSION_MAX_OUTPUT_TOKENS=8000

FRESHSERVICE_BASE_URL=https://your-domain.freshservice.com
FRESHSERVICE_API_KEY=your-freshservice-api-key

SECRET_KEY=replace-with-a-long-random-secret
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=your-generated-password-hash
ADMIN_PASSWORD_SALT=your-generated-password-salt

Never commit .env, API keys, passwords, AWS credentials, session secrets or local database files. The included .gitignore excludes these files.

Backend setup

Create and activate a virtual environment:

python3 -m venv venv
source venv/bin/activate

Install dependencies:

pip install -r requirements.txt

Generate an administrator password hash if required:

python -m app.scripts.generate_password_hash

Start the FastAPI backend:

uvicorn app.main:app --reload

The backend runs at:

http://127.0.0.1:8000

Health check:

GET http://127.0.0.1:8000/health

Interactive API documentation:

http://127.0.0.1:8000/docs

Frontend setup

From another terminal:

cd frontend
npm install
npm run dev

The frontend runs at:

http://localhost:5173

Application workflow

Sign in with the configured administrator account.

Enter a Freshservice ticket ID.

Review the retrieved service ticket.

Generate an AI Change Request preview.

Review and edit all generated sections.

Complete service, testing and planning fields.

Select CAB approvers when required.

Submit the Change Request to Freshservice.

Review generation status and token usage in the logs page.

Backend endpoints

Method

Endpoint

Purpose

GET

/health

Application health

POST

/auth/login

Authenticate and create a session token

GET

/ticket/{ticket_id}

Retrieve a Freshservice ticket

POST

/generate-preview/{ticket_id}

Generate an editable Change Request draft

POST

/create-change

Create the Freshservice Change Request

GET

/cab-members

Retrieve members of the configured CAB

POST

/changes/{change_id}/approval

Create an approval group

GET

/logs

Retrieve generation logs and summary data

Authenticated endpoints require:

Authorization: Bearer <session-token>

Security and data handling

Secrets are loaded from environment variables.

Passwords are verified using a salted PBKDF2 hash.

Authentication sessions are signed and time limited.

Sensitive ticket data is masked before Bedrock invocation.

Complete API URLs are reduced to endpoint paths, preserving technical meaning while removing hostnames.

AWS credentials should be provided through the standard AWS credential chain or an attached IAM role.

Generated content must be reviewed before a Change Request is submitted.

Validation

Before using the application in production, test:

Short tickets that should bypass compression

Oversized tickets that should trigger Nova Micro compression

Tickets containing nested email histories

Tickets containing merged alerts

Tickets containing explicit API paths and configuration values

Tickets with disclaimers followed by useful notes

AI responses with headings on separate lines or inline with their content

The backend console reports:

Cleaned content tokens
Compression threshold
Whether compression was used
Compression-model token usage
Final-model token usage
Combined token usage

Important limitations

AI-generated Change Requests can contain incomplete or incorrect conclusions and require human review.

AI compression cannot mathematically guarantee zero information loss.

Content available only inside screenshots or attachments is not read unless attachment extraction is implemented separately.

Extremely large Freshservice tickets can take longer to fetch and preprocess even when their final Bedrock input is small.

Token counts from different models have different prices; combined token volume is not itself a direct cost calculation.

Future improvements

Store compression and final-generation usage separately for precise cost reporting

Cache compressed ledgers using a hash of cleaned ticket content

Extract supported ticket attachments and screenshots

Add automated preprocessing and parser regression tests

Add configurable CAB selection

Add deployment configuration and CI checks

Screenshots

Suggested screenshots for a project demo:

Login and home screen
<img width="1856" height="1049" alt="image" src="https://github.com/user-attachments/assets/9205f0b5-90c2-4e89-931f-d3f19b3237e7" />


Freshservice ticket details
<img width="1856" height="1049" alt="image" src="https://github.com/user-attachments/assets/9ff135b2-e91f-42be-ac16-b7e690e0ea2d" />
<img width="1668" height="943" alt="image" src="https://github.com/user-attachments/assets/cdd46a86-73d6-4fc0-8753-53d68911a0f7" />


AI-generated Change Request preview
<img width="1856" height="1049" alt="image" src="https://github.com/user-attachments/assets/151db970-5eb6-4941-8dfc-19db62d025ea" />


Editable planning fields
<img width="1856" height="1049" alt="image" src="https://github.com/user-attachments/assets/140e4312-15e1-4b42-8331-46e2b4d69f3e" />


CAB approval selection
<img width="1856" height="1049" alt="image" src="https://github.com/user-attachments/assets/65dfa305-4ba9-4fb8-9d32-a60605a0c16f" />


Generation logs and token usage
<img width="1856" height="1049" alt="image" src="https://github.com/user-attachments/assets/5f5ee48d-9579-4873-9968-2b707fc5f724" />

License

This project was developed for demonstration and learning purposes.
