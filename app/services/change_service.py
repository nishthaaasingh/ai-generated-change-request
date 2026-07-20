import time
import json
from datetime import datetime, timezone

from app.services.freshservice import FreshserviceClient
from app.services.bedrock import BedrockClient
from app.prompts.prompt import PROMPT_TEMPLATE
from app.defaults import get_change_defaults
from app.utils.parser import parse_ai_change
from app.utils.html import html
from app.config import MODEL_ID
from app import db
from app.utils.conversation_preprocessor import (
    prepare_conversations,
    prepare_ticket_description,
)


class ChangeService:

    def __init__(self):
        self.freshservice = FreshserviceClient()
        self.bedrock = BedrockClient()

    # ---------------------------------------------------------
    # Generate AI Preview
    # ---------------------------------------------------------

    def generate_preview(self, ticket_id: int):

        start = time.time()

        log_id = db.insert_log(
            request_id="",
            ticket_id=ticket_id,
            subject="",
            status="in_progress",
            duration_seconds=None,
            ai_model=MODEL_ID,
            input_tokens=None,
            output_tokens=None,
            change_id=None,
            outcome=None,
            error=None,
            created_at=datetime.now(timezone.utc).isoformat(),
        )

        try:
            # Fetch Ticket

            response = self.freshservice.get_ticket(ticket_id)
            ticket = response["ticket"]

            conversations = self.freshservice.get_ticket_conversations(ticket_id)

            conversation_text = prepare_conversations(conversations)

            print("\n===== CONVERSATIONS FETCHED =====")
            print(f"Count: {len(conversations)}")

            print("\n===== CONVERSATION SUMMARY =====")
            print(f"Fetched: {len(conversations)}")
            print(f"Characters after cleaning: {len(conversation_text)}")

            if conversation_text:
                print("\nFirst 1000 characters:")
                print(conversation_text[:1000])

            ticket_type = (ticket.get("type") or "").strip()

            # Only show warning if not SR

            warning = None

            if ticket_type.lower() != "service request":

                warning = (
                    f"This ticket is '{ticket_type}'. "
                    "It is recommended to generate a Change Request from a Service Request."
                )

            # Prepare Ticket Description

            ticket_description = prepare_ticket_description(
                ticket.get("description_text", "")
            )

            print("\n===== CLEANED DESCRIPTION =====")
            print(ticket_description)

            # Generate Prompt

            prompt = PROMPT_TEMPLATE.format(
                subject=ticket.get("subject", ""),
                description=ticket_description,
                conversations=conversation_text,
                priority=ticket.get("priority", ""),
                type=ticket_type,
            )

            print("\n========== FINAL PROMPT ==========")
            print(prompt)
            print("==================================\n")

            # Generate AI

            ai_result = self.bedrock.generate_change_request(prompt)


            parsed = parse_ai_change(ai_result["text"])

            defaults = get_change_defaults()

            duration = round(time.time() - start, 2)

            sections = {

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

            db.update_log(
                log_id,
                subject=ticket.get("subject", ""),
                status="success",
                duration_seconds=duration,
                input_tokens=ai_result["input_tokens"],
                output_tokens=ai_result["output_tokens"],
                outcome="Change draft generated successfully.",
                sections_json=json.dumps(sections),
            )

            return {

                "log_id": log_id,

                "ai_model": MODEL_ID,

                "warning": warning,

                "ticket": ticket,

                "sections": sections

            }

        except Exception as e:
            duration = round(time.time() - start, 2)
            db.update_log(
                log_id,
                status="failed",
                duration_seconds=duration,
                outcome="Failed to generate draft.",
                error=str(e),
            )
            raise

    # ---------------------------------------------------------
    # Create Change
    # ---------------------------------------------------------

    def create_change(
        self,
        ticket_id: int,
        sections: dict,
        log_id: int | None = None,
    ):

        start = time.time()

        try:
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
                    "reason_for_change": {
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

                    "rollout_plan": {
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
                    },

                    "custom_fields": {
                        "cfp_validation_and_testing": {
                            "description": html(
                                sections.get(
                                    "Validation & Testing",
                                    ""
                                )
                            )
                        }
                    }
                }
            }

            self.freshservice.update_change(
                change_id,
                planning_payload,
            )



            if log_id:
                db.update_log(
                    log_id,
                    change_id=change_id,
                    status="success",
                    duration_seconds=round(time.time() - start, 2),
                    outcome="Change Request created successfully.",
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

        except Exception as e:
            if log_id:
                db.update_log(
                    log_id,
                    status="failed",
                    outcome="Failed to create Change Request.",
                    error=str(e),
                )
            raise