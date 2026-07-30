# AI-Assisted Change Request Architecture

## Overview

The application converts a Freshservice Service Request into an editable,
ITIL-aligned Change Request draft.

The workflow:

1. Retrieves the Freshservice ticket and its complete conversation history.
2. Removes deterministic email noise and duplicate content.
3. Masks recognized sensitive information.
4. Checks the size of the cleaned model input.
5. Uses Amazon Nova Micro only when compression is required.
6. Uses Amazon Nova Lite to generate the final Change Request.
7. Parses the response into seven editable sections.
8. Requires engineer review before creating the Freshservice Change Request.

## Processing Flow

![AI Change Request processing flow](images/ai-change-request-flow.png)

## System Architecture

![AI Change Request system architecture](images/ai-change-request-architecture.png)

The solution is organized into four logical layers:

### User Experience Layer

- **React and Material UI frontend** provides ticket lookup, Service Request
  review, editable AI preview, mandatory-field selection and final submission.
- **Engineer review** remains mandatory. The user can correct the generated
  content before creating a Change Request.

### Application Layer

- **FastAPI API** receives frontend requests and coordinates the workflow.
- **Freshservice client** retrieves ticket details and complete conversation
  history, and creates the final Change Request after confirmation.
- **Conversation preprocessor** removes deterministic noise, repeated email
  history and duplicate content while preserving technical facts.
- **Masking utility** replaces recognized sensitive values before model input
  is constructed.
- **Token router** selects the normal path or large-ticket compression path.
- **Response parser** validates and maps the model output into the seven
  required Change Request sections.
- **Change service** validates user-edited fields and submits the approved
  Change Request to Freshservice.

### AI Layer

- **Amazon Nova Micro** is called only when cleaned content exceeds the
  configured threshold. It converts the oversized input into a compact factual
  ledger.
- **Amazon Nova Lite** generates the final ITIL-aligned Change Request from
  either the complete cleaned content or the factual ledger.

### Data and Integration Layer

- **Freshservice REST API** supplies the source Service Request and receives the
  final Change Request.
- **Amazon Bedrock Runtime** provides managed access to Nova Micro and Nova
  Lite.
- **SQLite** stores operational run metadata such as status, duration, model
  name and token usage. Raw secrets and complete ticket content should not be
  retained in logs.

## End-to-End Sequence

1. The engineer enters a Freshservice ticket ID.
2. The frontend requests a preview from the FastAPI backend.
3. The backend retrieves the ticket, description and conversation history.
4. Deterministic preprocessing removes repetitive and non-technical noise.
5. Recognized sensitive information is masked.
6. The token router evaluates the cleaned input size.
7. Content within the threshold is sent directly to Nova Lite.
8. Oversized content is compressed by Nova Micro into a factual ledger, which
   is then sent to Nova Lite.
9. Nova Lite generates the seven required Change Request sections.
10. The parser validates the response and the frontend displays an editable AI
    preview.
11. The engineer reviews the draft, edits it if necessary and completes the
    mandatory planning fields.
12. Only after explicit submission does the backend create the Change Request
    through the Freshservice API.

## Standard Model Path

When the cleaned ticket is within the configured token threshold:

```text
Freshservice ticket
    → deterministic preprocessing
    → sensitive-data masking
    → Amazon Nova Lite
    → parsed Change Request draft
```

This path requires one Bedrock model call.

## Large-Ticket Model Path

When the cleaned ticket exceeds the configured token threshold:

```text
Freshservice ticket
    → deterministic preprocessing
    → sensitive-data masking
    → Amazon Nova Micro
    → structured factual ledger
    → Amazon Nova Lite
    → parsed Change Request draft
```

Nova Micro is not the final generation model. It creates a compact factual
ledger so that Nova Lite does not need to process the entire oversized ticket
history.

## Deterministic Preprocessing

Code-based preprocessing runs before any model invocation and may remove:

- Repeated To and Cc recipient lists
- Email signatures and legal disclaimers
- Microsoft Teams invitation details
- Quote markers and previously copied email history
- Empty monitoring-alert shells
- Exact duplicate email segments
- Merge-only system messages that contain no technical information
- Excessive whitespace

The cleaning process is designed to preserve explicitly named:

- APIs and endpoints
- Routes
- Services and components
- Resources
- Configuration values
- Useful merged-ticket information
- Technical findings and decisions

Because this stage is implemented in Python, it reduces model-input tokens
without creating an additional Bedrock inference charge.

## Sensitive-Data Masking

Before prompt construction, the application masks recognized patterns such as:

- Password-labelled values
- Email addresses
- Phone numbers
- Bearer tokens
- AWS access keys
- AWS ARNs
- JWTs
- UUIDs
- Ticket identifiers
- Some API-key formats

Masking is regex-based and should be supported by automated tests and
repository secret scanning. It must not be treated as a guarantee that every
possible secret format will be detected.

## Token Routing

The routing decision occurs after cleaning and masking:

```python
if cleaned_token_count > COMPRESSION_THRESHOLD_TOKENS:
    final_context = compress_with_nova_micro(cleaned_content)
else:
    final_context = cleaned_content

change_request = generate_with_nova_lite(final_context)
```

The compression threshold is configurable through:

```text
COMPRESSION_THRESHOLD_TOKENS
```

Compression is conditional because an unnecessary second model call would
increase latency and cost for normal-sized tickets.

## Amazon Nova Micro

Nova Micro performs the constrained compression task.

Its output is a structured factual ledger that may contain:

- Requested change
- Affected APIs, endpoints and resources
- Technical details and configuration values
- Decisions and approvals
- Timeline and latest clarification
- Risks and expected impact
- Rollout information
- Rollback information
- Validation evidence
- Open questions

The ledger must be validated as non-empty before final generation continues.

## Amazon Nova Lite

Nova Lite generates the final professional Change Request.

The required output contains these sections:

1. Change Subject
2. Change Description
3. Reason for Change
4. Impact
5. Rollout Plan
6. Rollback Plan
7. Validation & Testing

Nova Lite receives either the complete cleaned ticket or the compressed factual
ledger. It is always the final user-facing generation model.

## Parsing and Failure Handling

The backend parses the Nova Lite response using the required section headings.

If compression returns an empty result, or the final output cannot be parsed:

- Generation stops.
- No Freshservice Change Request is created.
- The backend returns an error.
- The failed operation is recorded using non-sensitive metadata.

## Human Review

The AI output is an editable draft, not an approval or implementation command.

Before submission, the engineer must verify:

- The requested change matches the source ticket.
- Named APIs, endpoints and resources are present.
- No unsupported infrastructure values were invented.
- Impact and downtime statements are accurate.
- Rollout and rollback steps are operationally appropriate.
- Validation steps are measurable.
- Mandatory Freshservice planning fields are complete.

The Freshservice write occurs only after explicit engineer confirmation.

```text
Editable AI preview
    → engineer review and corrections
    → mandatory field validation
    → explicit Create Change Request action
    → Freshservice Change Request
```

The application creates documentation and does not directly deploy, restart or
modify production infrastructure.

## Security Boundaries

- Credentials are loaded from environment configuration and must not be
  committed to source control.
- AWS access should use a least-privilege IAM role that permits only the
  required Bedrock model operations.
- Freshservice access should be limited to the ticket read operations and
  explicitly approved Change Request creation operation required by the
  workflow.
- Masking occurs before Bedrock invocation.
- Human review is required before the Freshservice write.
- Logs should retain only the minimum operational metadata required for
  troubleshooting and auditing.

## Token and Cost Controls

The design controls cost at three levels:

1. **Code-first cleaning** removes predictable repetition without an AI call.
2. **Conditional compression** uses Nova Micro only for oversized cleaned
   tickets.
3. **Bounded final context** prevents Nova Lite from repeatedly processing the
   complete oversized history.

Operational telemetry should record the compression-model and final-model token
usage separately without storing raw ticket content or prompts.
