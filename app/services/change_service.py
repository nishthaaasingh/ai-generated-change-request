from datetime import datetime, timedelta, timezone

from app.services.freshservice import FreshserviceClient
from app.services.bedrock import BedrockClient
from app.prompts.prompt import PROMPT_TEMPLATE


class ChangeService:

    def __init__(self):

        self.freshservice = FreshserviceClient()
        self.bedrock = BedrockClient()

    def generate_change(self, ticket_id: int):

        # --------------------------
        # Get Ticket
        # --------------------------

        response = self.freshservice.get_ticket(ticket_id)

        ticket = response["ticket"]

        # --------------------------
        # Generate Prompt
        # --------------------------

        prompt = PROMPT_TEMPLATE.format(
            subject=ticket.get("subject", ""),
            description=ticket.get("description_text", ""),
            priority=ticket.get("priority", ""),
            type=ticket.get("type", "")
        )

        # --------------------------
        # AI generates CR
        # --------------------------

        ai_change = self.bedrock.generate_change_request(prompt)

        # --------------------------
        # Planned Time
        # --------------------------

        start = datetime.now(timezone.utc) + timedelta(hours=1)
        end = start + timedelta(hours=2)

        # --------------------------
        # Freshservice Payload
        # --------------------------

        payload = {

            "subject": ticket["subject"],

            "description": ai_change,

            "status": 1,

            "priority": ticket.get("priority", 1),

            "impact": 1,

            "risk": 1,

            "change_type": 1,

            "planned_start_date": start.isoformat().replace("+00:00", "Z"),

            "planned_end_date": end.isoformat().replace("+00:00", "Z"),

            "requester_id": ticket["requester_id"],

            "group_id": ticket["group_id"],

            "department_id": ticket["department_id"],

            "agent_id": 27006263188,

            "custom_fields": {

                "environment": "PROD",

                "tested_on_non_prod": "Yes",

                "cost_impact": "No",

                "msf_services": [
                    "Security Group"
                ]
            }

        }

        change = self.freshservice.create_change(payload)

        return {

            "ticket_id": ticket_id,

            "ticket_subject": ticket["subject"],

            "change": change

        }