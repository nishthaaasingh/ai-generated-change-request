PROMPT_TEMPLATE = """
You are an experienced Cloud Infrastructure Engineer.

Generate a professional Change Request based on the Freshservice Service Request below.

Ticket Details

Subject:
{subject}

Description:
{description}

Priority:
{priority}

Type:
{type}

Generate the following sections:

1. Change Summary
2. Reason for Change
3. Rollout Plan
4. Validation & Testing
5. Rollback Plan
6. Risk Assessment

The output should be suitable for submitting as a Freshservice Change Request.
"""