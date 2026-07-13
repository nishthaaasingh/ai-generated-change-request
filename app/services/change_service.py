from fastapi import HTTPException

from app.services.freshservice import FreshserviceClient
from app.services.bedrock import BedrockClient
from app.prompts.prompt import PROMPT_TEMPLATE
from app.defaults import get_change_defaults
from app.utils.parser import parse_ai_change
from app.utils.html import html


class ChangeService:

    def __init__(self):
        self.freshservice = FreshserviceClient()
        self.bedrock = BedrockClient()

    def generate_change(self, ticket_id: int):

        # ----------------------------------
        # Get Ticket
        # ----------------------------------

        response = self.freshservice.get_ticket(ticket_id)
        ticket = response["ticket"]

        # ----------------------------------
        # Validate Ticket Type
        # ----------------------------------

        ticket_type = (ticket.get("type") or "").strip()

        if ticket_type.lower() != "service request":
            raise HTTPException(
                status_code=400,
                detail={
                    "message": "Change Request can only be generated for Service Request tickets.",
                    "ticket_id": ticket_id,
                    "ticket_type": ticket_type
                }
            )

        # ----------------------------------
        # Generate Prompt
        # ----------------------------------

        prompt = PROMPT_TEMPLATE.format(
            subject=ticket.get("subject", ""),
            description=ticket.get("description_text", ""),
            priority=ticket.get("priority", ""),
            type=ticket_type
        )

        # ----------------------------------
        # Generate AI Change Request
        # ----------------------------------

        ai_change = self.bedrock.generate_change_request(prompt)

        # ----------------------------------
        # Parse AI Sections
        # ----------------------------------

        sections = parse_ai_change(ai_change)

        print("\n========== AI SECTIONS ==========")
        print(sections.keys())

        # ----------------------------------
        # Load Default Values
        # ----------------------------------

        defaults = get_change_defaults()

        # ----------------------------------
        # Create Change Payload
        # ----------------------------------

        payload = {

            "subject": ticket["subject"],

            "description": html(
                sections.get(
                    "Change Description",
                    sections.get("Reason for Change", "")
                )
            ),

            "status": defaults["status"],

            "priority": ticket.get("priority", 1),

            "impact": defaults["impact"],

            "risk": defaults["risk"],

            "change_type": defaults["change_type"],

            "planned_start_date": defaults["planned_start_date"],

            "planned_end_date": defaults["planned_end_date"],

            "requester_id": ticket["requester_id"],

            "group_id": ticket["group_id"],

            "department_id": ticket["department_id"],

            "agent_id": defaults["agent_id"],

            "custom_fields": defaults["custom_fields"]

        }

        # ----------------------------------
        # Create Change Request
        # ----------------------------------

        print("========== FINAL CHANGE PAYLOAD ==========")
        print(payload)

        try:
            change = self.freshservice.create_change(payload)

            change_id = change["change"]["id"]

            print("Created Change ID:", change_id)

        except Exception as e:
            print("CHANGE CREATION FAILED:", e)
            raise

        # ----------------------------------
        # Populate Planning Fields
        # ----------------------------------

        planning_payload = {

            "planning_fields": {

                "change_reason": {
                    "description": html(
                        sections["Reason for Change"]
                    )
                },

                "change_impact": {
                    "description": html(
                        sections["Impact"]
                    )
                },

                "change_plan": {
                    "description": html(
                        sections["Rollout Plan"]
                    )
                },

                "backout_plan": {
                    "description": html(
                        sections["Rollback Plan"]
                    )
                }

            }

        }

        # ----------------------------------
        # Validation & Testing
        # ----------------------------------

        validation_payload = {

            "description": html(
                sections["Validation & Testing"]
            )

        }

        # ----------------------------------
        # Update Planning Fields
        # ----------------------------------

        self.freshservice.update_change(
            change_id,
            planning_payload
        )


        # ----------------------------------
        # Update Validation & Testing
        # Internal Freshservice API
        # ----------------------------------

        self.freshservice.update_validation_field(
            change_id,
            validation_payload
        )


        # ----------------------------------
        # Response
        # ----------------------------------

        return {

            "message": "Change Request created successfully.",

            "ticket_id": ticket_id,

            "ticket_type": ticket_type,

            "ticket_subject": ticket["subject"],

            "change_id": change_id,

            "change": change

        }