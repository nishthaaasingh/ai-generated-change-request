# User Guide

## Purpose

The AI-Assisted Change Request application converts a Freshservice ticket into
an editable, ITIL-aligned Change Request draft. The application assists the
engineer; it does not replace technical review or approval.

## Before You Begin

Confirm that:

- You can sign in to the application.
- The source ticket exists in Freshservice.
- The ticket contains enough information to explain the requested change.
- The backend can access Freshservice and Amazon Bedrock.
- You are authorized to review and create Change Requests.

## Generate a Draft

1. Sign in with your application credentials.
2. Enter the Freshservice ticket ID.
3. Open the ticket and review its subject, description, priority, impact and
   type.
4. Select **Generate AI Draft**.
5. Wait while the application retrieves and processes the complete ticket
   conversation history.

The application removes repeated email noise, masks recognized sensitive
information and conditionally compresses unusually large tickets before final
generation.

## Review the AI Preview

Review and, where necessary, edit all seven sections:

1. Change Subject
2. Change Description
3. Reason for Change
4. Impact
5. Rollout Plan
6. Rollback Plan
7. Validation & Testing

Verify that:

- The draft describes the actual requested change.
- Every relevant API, route, endpoint, service and configuration value is
  included.
- No unsupported server, account, version or infrastructure detail was added.
- Impact and downtime statements are accurate.
- Rollout steps are practical and ordered.
- Rollback steps can restore the previous state.
- Validation checks are specific and measurable.

## Complete Change Details

Complete or confirm the mandatory Freshservice fields:

- Tested on non-production
- Planned start date
- Planned end date
- Service
- CAB approvers, where applicable

## Create the Change Request

1. Perform the final human review.
2. Select **Create Change Request**.
3. Wait for the success response.
4. Open the returned Freshservice Change Request ID.
5. Confirm the description, planning fields, dates, service and approval group.

The application creates Change Request documentation only. It does not deploy,
restart or modify production infrastructure.

## Common Errors

### Ticket not found

Check the ticket ID and confirm that the configured Freshservice account can
read the ticket.

### No useful ticket content

Add sufficient technical and operational details to the source ticket, then
generate the draft again. A subject alone is not reliable input.

### Bedrock generation failed

Confirm AWS credentials or IAM role permissions, Region, model access and model
IDs. Retry only after the underlying error is resolved.

### AI output could not be parsed

The final response did not contain all required headings. Generate again or
inspect the backend error and model response. Do not create a Change Request
from incomplete parsed content.

### Compression failed

The large-ticket compression result was empty or invalid. Preserve the original
ticket and investigate the compression call rather than silently continuing
with missing context.

### Change Request creation failed

Confirm mandatory fields, Freshservice API permissions, payload field names and
date formats. The AI preview may still exist even when Freshservice creation
fails.

## Good Input Practices

Include the requested change, affected services, implementation approach,
expected impact, validation evidence, rollback method, planned window and any
approvals. Attachments should also be summarized in ticket text because the
application does not automatically interpret unavailable attachment contents.

