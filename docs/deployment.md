# Deployment Guide

## Components

- FastAPI backend
- React and Vite frontend
- Amazon Bedrock Runtime
- Freshservice REST API
- SQLite operational log store for the prototype

## Prerequisites

- Python 3.12 or a project-supported Python version
- Node.js and npm
- AWS account and approved Bedrock model access
- Freshservice API credentials
- Git

## Local Setup

Clone and enter the repository:

```bash
git clone https://github.com/<username>/ai-generated-change-request.git
cd ai-generated-change-request
```

Create and activate the Python environment:

```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Install frontend dependencies:

```bash
cd frontend
npm install
cd ..
```

## Environment Configuration

Create a local `.env` file that is excluded from Git:

```text
AWS_REGION=
MODEL_ID=amazon.nova-lite-v1:0
COMPRESSION_MODEL_ID=amazon.nova-micro-v1:0
COMPRESSION_THRESHOLD_TOKENS=20000
COMPRESSION_MAX_OUTPUT_TOKENS=8000

FRESHSERVICE_BASE_URL=
FRESHSERVICE_API_KEY=

SECRET_KEY=
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=
ADMIN_PASSWORD_SALT=
```

Use only variables that are implemented by the deployed code version. Verify
that the compression variables are present in `app/config.py` before enabling
the large-ticket path.

Generate the administrator password hash using the project script rather than
storing a plaintext password.

## Run Locally

Start the backend:

```bash
uvicorn app.main:app --reload
```

Verify:

```text
GET http://127.0.0.1:8000/health
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open the Vite URL shown in the terminal.

## AWS Deployment Pattern

A production deployment can use:

- Static frontend hosted from an approved web hosting service
- FastAPI backend packaged as a container
- Amazon ECS/Fargate or another approved compute service
- IAM task role for Bedrock invocation
- AWS Secrets Manager for Freshservice and application secrets
- Managed database where multi-instance or durable logging is required
- Centralized monitoring for availability, errors, latency and token usage

SQLite is acceptable for a single-instance prototype. It is not suitable for
multiple backend replicas or highly available production storage. Moving to a
managed database later does not change the AI processing flow, but the database
access layer and schema migration must be updated.

## IAM

Grant only the Bedrock actions required by the implemented client and restrict
resources to approved models when supported by the policy design. Do not attach
`AdministratorAccess`.

The application does not need permission to update production infrastructure.

## Production Configuration

Before deployment:

- Replace localhost-only frontend/backend URLs with approved environment
  configuration.
- Restrict CORS to the deployed frontend origin.
- Disable verbose debug printing of prompts, ticket bodies, payloads and API
  responses.
- Configure secret retrieval.
- Configure log retention.
- Confirm Bedrock and Freshservice connectivity.
- Add health checks.
- Back up or migrate the operational database as required.

## Validation

1. Confirm `/health` returns `UP`.
2. Confirm login succeeds and unauthorized API requests are rejected.
3. Retrieve a non-sensitive test ticket.
4. Generate an AI preview.
5. Confirm masking and preprocessing results without logging raw secrets.
6. Test both token-routing paths.
7. Verify all seven sections are parsed.
8. Edit the preview and create a test Change Request.
9. Confirm planning fields and optional CAB approval group.
10. Confirm token usage, duration and status are recorded.

## Rollback

If deployment fails:

1. Stop traffic to the new backend version.
2. Restore the previous application image or release.
3. Restore compatible environment configuration.
4. Restore the database backup if a schema change was applied.
5. Verify health, authentication, preview generation and Freshservice access.

Do not delete the previous working release until post-deployment validation is
complete.

