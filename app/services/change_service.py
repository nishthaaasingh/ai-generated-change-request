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

    # ---------------------------------------------------------
    # Generate AI Preview
    # ---------------------------------------------------------

    def generate_preview(self, ticket_id: int):

        # Fetch Ticket

        response = self.freshservice.get_ticket(ticket_id)
        ticket = response["ticket"]

        ticket_type = (ticket.get("type") or "").strip()

        # Only show warning if not SR

        warning = None

        if ticket_type.lower() != "service request":

            warning = (
                f"This ticket is '{ticket_type}'. "
                "It is recommended to generate a Change Request from a Service Request."
            )

        # Generate Prompt

        prompt = PROMPT_TEMPLATE.format(
            subject=ticket.get("subject", ""),
            description=ticket.get("description_text", ""),
            priority=ticket.get("priority", ""),
            type=ticket_type,
        )

        # Generate AI

        ai_response = self.bedrock.generate_change_request(prompt)

        parsed = parse_ai_change(ai_response)

        defaults = get_change_defaults()

        return {

            "warning": warning,

            "ticket": ticket,

            "sections": {

                "Change Subject":
                    parsed.get(
                        "Change Subject",
                        ticket.get("subject", "")
                    ),

                "Change Description":
                    parsed.get(
                        "Change Description",
                        ""
                    ),

                "Reason for Change":
                    parsed.get(
                        "Reason for Change",
                        ""
                    ),

                "Impact":
                    parsed.get(
                        "Impact",
                        ""
                    ),

                "Rollout Plan":
                    parsed.get(
                        "Rollout Plan",
                        ""
                    ),

                "Rollback Plan":
                    parsed.get(
                        "Rollback Plan",
                        ""
                    ),

                "Validation & Testing":
                    parsed.get(
                        "Validation & Testing",
                        ""
                    ),

                # Editable fields

                "tested_on_non_prod":
                    defaults["custom_fields"]["tested_on_non_prod"],

                "planned_start_date":
                    defaults["planned_start_date"],

                "planned_end_date":
                    defaults["planned_end_date"],

                "service":
                    defaults["custom_fields"]["msf_services"][0]

            }

        }

    # ---------------------------------------------------------
    # Create Change
    # ---------------------------------------------------------

    def create_change(
        self,
        ticket_id: int,
        sections: dict,
    ):

        response = self.freshservice.get_ticket(ticket_id)

        ticket = response["ticket"]

        defaults = get_change_defaults()

        # -------------------------------------------------
        # Create Payload
        # -------------------------------------------------

        payload = {

            "subject": sections.get(
                "Change Subject",
                ticket["subject"]
            ),

            "description": html(
                sections.get(
                    "Change Description",
                    ""
                )
            ),

            "status": defaults["status"],

            "priority": ticket.get("priority", 1),

            "impact": defaults["impact"],

            "risk": defaults["risk"],

            "change_type": defaults["change_type"],

            "planned_start_date": (
                sections.get("planned_start_date")
                or defaults["planned_start_date"]
            ),

            "planned_end_date": (
                sections.get("planned_end_date")
                or defaults["planned_end_date"]
            ),

            "requester_id": ticket["requester_id"],

            "group_id": ticket["group_id"],

            "department_id": ticket["department_id"],

            "agent_id": defaults["agent_id"],

            "custom_fields": {

                "environment": "PROD",

                "tested_on_non_prod": sections.get(
                    "tested_on_non_prod",
                    "Yes"
                ),

                "cost_impact": "No",

                "msf_services": [

                    sections.get(
                        "service",
                        "Security Group"
                    )

                ]

            }

        }

        print("\n========== CREATE PAYLOAD ==========")
        print(payload)

        # -------------------------------------------------
        # Create Change
        # -------------------------------------------------

        change = self.freshservice.create_change(payload)

        change_id = change["change"]["id"]

        print(f"\nCreated Change ID: {change_id}")

        # -------------------------------------------------
        # Planning Fields
        # -------------------------------------------------

        planning_payload = {

            "planning_fields": {

                "change_reason": {

                    "description": html(

                        sections.get(
                            "Reason for Change",
                            ""
                        )

                    )

                },

                "change_impact": {

                    "description": html(

                        sections.get(
                            "Impact",
                            ""
                        )

                    )

                },

                "change_plan": {

                    "description": html(

                        sections.get(
                            "Rollout Plan",
                            ""
                        )

                    )

                },

                "backout_plan": {

                    "description": html(

                        sections.get(
                            "Rollback Plan",
                            ""
                        )

                    )

                }

            }

        }

        self.freshservice.update_change(
            change_id,
            planning_payload,
        )

        # -------------------------------------------------
        # Validation
        # -------------------------------------------------

        validation_payload = {

            "description": html(

                sections.get(
                    "Validation & Testing",
                    ""
                )

            )

        }

        self.freshservice.update_validation_field(
            change_id,
            validation_payload,
        )

        # -------------------------------------------------
        # Response
        # -------------------------------------------------

        return {

            "message": "Change Request created successfully.",

            "ticket_id": ticket_id,

            "change_id": change_id,

            "change": change

        }