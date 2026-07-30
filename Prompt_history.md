# Prompt History

This document records the evolution of the prompts used by the AI-Assisted Change Request Creation project.

It intentionally excludes real Freshservice ticket content, personal information, credentials, internal URLs, customer data, and generated production records.

## Objectives

The prompting workflow was developed to:

* Convert Freshservice Service Requests into structured, ITIL-aligned Change Requests
* Use the complete cleaned description and conversation history
* Preserve explicit technical details
* Prefer later clarifications when messages conflict
* Avoid fabrication
* Produce sections that can be parsed reliably
* Reduce token cost for exceptionally large tickets
* Keep a human reviewer in control of the final submission

## Version history

### Version 1 — Basic Change Request generation

The first prompt asked the model to behave as an experienced Site Reliability Engineer and convert a Freshservice Service Request into a Change Request.

Initial output sections:

1. Change Subject
2. Change Description
3. Reason for Change
4. Impact
5. Rollout Plan
6. Rollback Plan
7. Validation & Testing

Problem addressed:

* Establish a predictable ITIL-oriented output structure.

Limitation:

* The model could rely too heavily on the ticket subject or description and underuse conversation history.

---

### Version 2 — Complete conversation context

The prompt was extended to explicitly use:

* Ticket subject
* Ticket description
* Complete conversation history
* Priority
* Ticket type

Instruction introduced:

```text
Use both the Service Request and the Conversation History to understand the complete requirement.
```

Problem addressed:

* Important rollout, approval, monitoring, rollback, and validation details were frequently present only in conversations.

Related preprocessing decision:

* Stop truncating email content at `On ... wrote:`.
* Stop truncating content after `Regards`, `Thanks`, or similar sign-offs.

---

### Version 3 — Conflict resolution

Instruction introduced:

```text
The Conversation History may contain important implementation details,
clarifications, testing information, approvals, or rollback considerations.
If there is conflicting information, prefer the latest clarification.
```

Problem addressed:

* Long-running tickets often contained an initial plan that was changed later.
* The model needed to distinguish an earlier suggestion from the final approved direction.

---

### Version 4 — Reply and forwarded-subject protection

Instructions introduced:

```text
The Subject line may be inherited from an older, unrelated email thread.
Determine the actual requested change primarily from the Description and
the most recent entries in the Conversation History.
```

```text
If the Subject appears to describe a different topic than the Description
or Conversation History, disregard the Subject's topic and follow the
Description and Conversation History.
```

Problem addressed:

* Freshservice tickets created from `Re:` or `Fwd:` email chains could carry an outdated or misleading subject.
* The model occasionally generated a Change Request for the subject topic instead of the actual request.

Supporting application behaviour:

* `subject_was_reply_or_forward()` warns the reviewer when the original subject begins with `Re:`, `Fw:`, or `Fwd:`.

---

### Version 5 — Narrow-request fidelity

Instructions introduced:

```text
Never describe a different type of change than what is stated in the
Description or Conversation History.
```

```text
If the actual request is narrow or simple, describe that narrow request
itself. Do not expand it into an unrelated migration, deployment, or
infrastructure change merely because the surrounding email thread mentions one.
```

Problem addressed:

* Small requests such as monitoring setup, access grants, permission changes, or credential sharing could be incorrectly expanded into larger technical changes.

---

### Version 6 — Anti-hallucination rules

Instructions introduced:

```text
Do not invent environment-specific details such as server names, hostnames,
namespaces, deployment names, pod names, IP addresses, database names,
versions, resource IDs, or AWS account IDs.
```

```text
If specific implementation details are unavailable, write realistic and
generic operational guidance for the actual requested change instead of
fabricating information.
```

Problem addressed:

* The model could generate plausible but unsupported commands, infrastructure names, or configuration values.

---

### Version 7 — Explicit API and resource preservation

Instruction introduced:

```text
Preserve every explicitly named API, endpoint, route, service, component,
channel, resource, and configuration value from the Description and
Conversation History.
```

Stronger form used when required:

```text
Do not replace provided names with generic phrases such as "specified APIs",
"identified APIs", "relevant services", or "affected components".
```

Problem addressed:

* The model sometimes replaced a complete list of APIs with a phrase such as “the specified APIs.”

Supporting preprocessing decisions:

* Preserve standalone API URLs.
* Mask URL hostnames while retaining endpoint paths.
* Preserve route parameters such as `{contentType}` and `{contentId}`.

---

### Version 8 — Output-format reliability

The output prompt was constrained to the seven required headings in a fixed order.

Instruction:

```text
Return ONLY the following sections in this exact order:

Change Subject
Change Description
Reason for Change
Impact
Rollout Plan
Rollback Plan
Validation & Testing
```

Problem addressed:

* Reliable frontend mapping and Freshservice field creation require deterministic section names.

Parser improvements:

* Support headings on separate lines.
* Support inline headings such as `Impact: No downtime is expected.`
* Support optional Markdown heading characters.
* Match headings only at the beginning of a line.
* Avoid interpreting the word “impact” inside a sentence as the Impact heading.

---

### Version 9 — Section-specific guidance

Each output section received a clearer purpose:

#### Change Subject

* Concise, professional, CAB-appropriate title
* Maximum 80 characters
* No ticket number

#### Change Description

* Executive summary of what is changing, why, and expected outcome
* No implementation steps

#### Reason for Change

* Business, operational, or technical justification
* Expected benefit

#### Impact

* Effect on infrastructure, applications, and end users
* Downtime expectation
* Avoid repeating the root cause

#### Rollout Plan

* Pre-checks
* Implementation sequence
* Post-change verification
* Commands only when supported by ticket content

#### Rollback Plan

* Restoration approach
* Rollback verification

#### Validation & Testing

* Application behaviour
* Infrastructure health
* Monitoring, logs, alerts, and relevant verification

Problem addressed:

* Reduce repetition between Change Description, Reason for Change, and Impact.
* Improve the operational usefulness of rollout, rollback, and validation content.

---

### Version 10 — Controlled use of lists

Original rule:

```text
Do not use markdown, bullet points, numbered lists, tables, or separator lines.
```

Revised rule:

```text
Bullet points may be used only when necessary to preserve a complete list
of APIs, endpoints, routes, services, or resources. Do not use Markdown
tables or separator lines.
```

Problem addressed:

* A strict no-list rule encouraged the model to summarize or omit long API and resource lists.

---

### Version 11 — Exceptional-ticket compression

Large cleaned tickets that exceed the configured token threshold are compressed with Amazon Nova Micro before final generation.

Compression is not requested as a normal prose summary. It is requested as a structured factual ledger.

Core compression instructions:

```text
Preserve every unique factual detail that could affect a Change Request.
```

```text
Do not invent information.
Do not omit technical details.
Do not replace exact API names or endpoints with generic phrases.
When information conflicts, preserve both versions and their timeline.
```

Compression ledger sections:

1. Requested Change
2. Affected APIs and Resources
3. Decisions and Approvals
4. Technical Details
5. Timeline and Corrections
6. Risks and Impact
7. Rollout Information
8. Rollback Information
9. Validation Information
10. Open Questions

Problem addressed:

* Bound the expensive final-model input for exceptionally large tickets.
* Preserve important details more reliably than a generic summarization request.

---

## Current generation prompt structure

The current generation prompt follows this structure:

```text
ROLE
You are a senior Site Reliability Engineer responsible for preparing
ITIL-compliant Change Requests.

TASK
Convert the Freshservice Service Request into a professional Change Request
suitable for CAB review.

SERVICE REQUEST
- Subject
- Description or compressed factual ledger
- Conversation History
- Priority
- Type

CORE INSTRUCTIONS
- Use the complete provided context.
- Preserve explicitly named APIs, endpoint paths, routes, services,
  components, channels, resources, and configuration values.
- Prefer the latest clarification when messages conflict.
- Do not allow an inherited Reply or Forward subject to override the
  actual requested change.
- Ignore greetings, signatures, duplicate content, automated messages,
  and unrelated discussion.
- Do not turn a narrow request into a different or larger change.
- Do not invent environment-specific details.

OUTPUT
Change Subject
Change Description
Reason for Change
Impact
Rollout Plan
Rollback Plan
Validation & Testing

STYLE
- Professional
- Concise
- Technical
- Complete sentences
- No generic filler
- No unsupported details
```

The executable prompt is maintained in:

```text
app/prompts/prompt.py
```

## Current compression prompt structure

```text
TASK
Convert cleaned service-ticket content into a compact factual ledger for
generating an ITIL Change Request.

PRESERVE
- Exact API names, endpoints, and routes
- Exact services, components, and resources
- Configuration values, numbers, and thresholds
- Requested changes
- Decisions and approvals
- Dates and timelines
- Later corrections or reversals
- Implementation instructions and commands
- Environments
- Risks and expected impact
- Rollback and validation information
- Unresolved questions
- References to unavailable attachments

REMOVE ONLY
- Exact repetition
- Repeated reminders without new information
- Greetings
- Signatures
- Recipient lists
- Email formatting
- Disclaimers
- Meeting boilerplate

SAFETY
- Do not invent information.
- Do not omit technical details.
- Do not replace exact API names with generic phrases.
- Preserve conflicting versions and their timeline.
```

The executable compression prompt is maintained in:

```text
app/services/bedrock.py
```

## Prompt execution flow

```mermaid
flowchart TD
    A["Cleaned ticket content"] --> B["Token threshold check"]
    B --> C{"Oversized ticket?"}
    C -->|No| D["Full cleaned content"]
    C -->|Yes| E["Nova Micro factual ledger"]
    D --> F["Final generation prompt"]
    E --> F
    F --> G["Nova Lite generation"]
    G --> H["Seven parsed sections"]
    H --> I["Human review and edit"]
```

## Prompt evaluation checklist

When modifying either prompt, test against:

* A short and complete Service Request
* A ticket with most details in conversations
* A long nested email chain
* A ticket containing explicit API paths
* A ticket containing a later correction
* A ticket with a misleading `Re:` or `Fwd:` subject
* A narrow monitoring or access request
* A large merged-alert ticket
* A response with headings on separate lines
* A response with inline headings

Verify:

* No provided API or resource name is omitted
* No unsupported infrastructure value is invented
* Later decisions override earlier suggestions only when appropriate
* Reason, Impact, Rollout, Rollback, and Validation remain distinct
* Parser output contains all seven sections
* Compressed tickets retain the same essential facts as full-content tickets

## Change-control guidance

When updating prompts:

1. Record the reason for the change in this file.
2. Preserve the previous behaviour description.
3. Test both compressed and uncompressed tickets.
4. Compare token usage and factual coverage.
5. Do not include real customer tickets or secrets in test fixtures.
6. Require human review before production submission.
