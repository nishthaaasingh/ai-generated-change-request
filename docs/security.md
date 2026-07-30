# Security and Compliance

## Security Objective

The application must minimize exposure of company, customer and operational
data while using Amazon Bedrock and Freshservice.

## AI Processing

- Use AWS Bedrock only for company ticket processing.
- Mask recognized secrets and PII before model invocation.
- Do not send passwords, private keys, certificates, access keys, tokens or
  unapproved customer data to the model.
- Do not log complete prompts, raw ticket bodies or unmasked model input in
  production.
- Retain only the minimum metadata needed for troubleshooting and auditing.

## Credential Management

- Never hardcode credentials.
- Keep `.env` files outside source control.
- Prefer IAM roles for AWS-hosted workloads.
- Store deploy-time secrets in AWS Secrets Manager or an equivalent approved
  secret store.
- Rotate exposed credentials immediately.
- Use a stable, protected `SECRET_KEY` for application sessions.
- Store only salted password hashes, never plaintext passwords.

## Least Privilege

The backend identity should receive only:

- Permission to invoke the approved Bedrock models.
- Freshservice read access for tickets, conversations and CAB information.
- Freshservice write access required to create and update a Change Request and,
  when selected, its approval group.

The application does not require permission to modify AWS production
infrastructure.

## Data Flow Controls

1. Ticket data is retrieved by the backend.
2. Deterministic noise removal occurs locally.
3. Sensitive-data masking occurs before Bedrock.
4. Only cleaned and masked content is sent for AI processing.
5. The draft is displayed for human review.
6. Freshservice is updated only after explicit user submission.

## Logging and Retention

Recommended log fields:

- Ticket ID
- Timestamp
- Status
- Model ID
- Input and output token counts
- Duration
- Created Change Request ID
- Sanitized error category

Avoid storing:

- Raw descriptions and conversations
- Full prompts
- Model responses containing sensitive ticket data
- API keys, authorization headers or session tokens

Define a retention period based on operational and audit requirements, then
delete data when it is no longer needed.

## Repository Safety

Before making the repository public:

```bash
git ls-files | grep -E '(^|/)(\.env|logs\.db)$|__pycache__|\.pyc$'
git grep -nEi 'password|secret|api[_-]?key|access[_-]?key|token'
```

Review every match manually. Secret scanners such as Gitleaks may also be used.

Recommended `.gitignore` entries:

```gitignore
.env
.env.*
venv/
node_modules/
__pycache__/
*.py[cod]
*.db
*.code-workspace
```

If a real secret was committed previously, deleting the current file is not
enough. Rotate the secret and remove it from Git history using an approved
history-rewrite process.

## Human Review

The engineer must validate accuracy, impact, downtime, rollout, rollback,
testing and named resources before submission. The application must not
automatically approve or execute the change.

## Residual Risks

- Masking patterns may miss unknown secret formats.
- Application debug statements can accidentally expose content.
- AI output may contain unsupported claims.
- Overly broad Freshservice credentials increase write risk.
- Local SQLite data can contain operational metadata and must not be published.

