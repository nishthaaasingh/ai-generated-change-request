# Model Card

## System Purpose

The system generates an editable, ITIL-aligned Change Request draft from a
Freshservice ticket and its conversation history.

It is intended for production support, SRE, Cloud and DevOps engineers who
already understand the requested change and remain responsible for reviewing
the generated draft.

## Models

### Amazon Nova Lite

Nova Lite is the final generation model. It receives either:

- The complete cleaned and masked ticket content; or
- A compressed factual ledger for an oversized ticket.

It produces:

1. Change Subject
2. Change Description
3. Reason for Change
4. Impact
5. Rollout Plan
6. Rollback Plan
7. Validation & Testing

### Amazon Nova Micro

Nova Micro is a conditional compression model. It is called only when cleaned
content exceeds the configured token threshold.

It produces a structured factual ledger containing the requested change,
affected APIs and resources, technical facts, decisions, risks, rollout,
rollback, validation and unresolved questions. It does not produce the final
user-facing Change Request.

## Model Routing

```text
Cleaned input within threshold
    → Nova Lite
    → Change Request draft

Cleaned input above threshold
    → Nova Micro
    → factual ledger
    → Nova Lite
    → Change Request draft
```

The default threshold used by the project is 20,000 cleaned input tokens and
should remain configurable.

## Why Two Models Are Used

Code-based preprocessing removes predictable repetition at no model-inference
cost. Conditional Nova Micro compression handles the remaining exceptional
ticket size. Nova Lite then receives bounded, relevant context for final
writing.

This avoids charging every normal ticket for a second model call and avoids
repeatedly sending a very large history to the final generation model.

## Expected Behaviour

The output should:

- Remain faithful to the source ticket.
- Preserve explicitly named technical entities.
- Prefer the latest clarification when the conversation conflicts.
- Avoid inventing environment-specific values.
- Use concise, professional language suitable for CAB review.
- Provide practical rollout, rollback and validation guidance.

## Known Limitations

- If the ticket contains no meaningful data, a reliable Change Request cannot
  be generated and the application should return an error.
- The model cannot read attachments that are unavailable in the retrieved
  ticket text.
- Poor, contradictory or outdated source information can produce an inaccurate
  draft.
- AI output can be incomplete, generic or factually incorrect.
- Compression can omit or distort context, especially in extremely long or
  inconsistent conversations.
- Regex-based masking cannot guarantee detection of every secret or PII format.
- Named entities may be lost if preprocessing or compression rules are too
  aggressive.
- The parser depends on the expected section headings.
- Generic rollout or rollback guidance may be produced when the source omits
  implementation details.
- Token estimates may differ from Bedrock-reported usage when a model does not
  support token counting.
- Model availability, capabilities and pricing vary by AWS Region and may
  change.

## Prohibited Uses

Do not use the output to:

- Automatically execute a production change.
- Replace engineering approval or CAB governance.
- Infer or fabricate missing credentials, resource IDs or infrastructure data.
- Process unmasked passwords, keys, tokens, certificates or customer PII.

## Human Oversight

An engineer must verify every generated section and explicitly submit the
final Change Request. The AI preview is a draft, not an approved plan.

## Evaluation

Evaluate the solution using representative tickets and measure:

- Completeness of the seven required sections
- Preservation of named technical entities
- Unsupported or hallucinated details
- Correct identification of the requested change
- Manual editing required
- Parser success rate
- Input and output token usage
- Generation duration
- Compression activation and factual-ledger quality

