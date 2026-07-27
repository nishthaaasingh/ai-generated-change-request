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
    clean_subject,
    subject_was_reply_or_forward,
    is_content_thin,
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

            # Prepare Ticket Description

            ticket_description = prepare_ticket_description(
                ticket.get("description_text", "")
            )

            print("\n===== CLEANED DESCRIPTION =====")
            print(ticket_description)

            raw_subject = ticket.get("subject", "")
            prompt_subject = clean_subject(raw_subject)

            # -------------------------------------------------
            # Warnings
            # -------------------------------------------------
            # Collect anything the reviewer should know before trusting
            # the AI-generated draft at face value — a thin ticket or a
            # Subject inherited from a Reply/Forward chain can lead the
            # model to write a confident-sounding but wrong draft.

            warnings = []

            if ticket_type.lower() != "service request":

                warnings.append(
                    f"This ticket is '{ticket_type}'. "
                    "It is recommended to generate a Change Request from a Service Request."
                )

            if is_content_thin(ticket_description, conversation_text):

                warnings.append(
                    "This ticket has very little descriptive detail in its "
                    "Description and Conversation History. The AI-generated "
                    "draft may be generic or based mainly on the Subject "
                    "line — please review it carefully against the actual "
                    "request before submitting."
                )

            if subject_was_reply_or_forward(raw_subject):

                warnings.append(
                    "This ticket's Subject looks like it was inherited from "
                    "a Reply/Forward email chain and may describe an older "
                    "or unrelated topic. Please confirm the AI-generated "
                    "draft matches the actual request rather than the "
                    "Subject line."
                )

            warning = " ".join(warnings) if warnings else None

            # Generate Prompt

            prompt = PROMPT_TEMPLATE.format(
                subject=prompt_subject,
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
            print("\n========== RAW AI RESULT ==========")
            print(ai_result)
            print("===================================")

            print("\n========== AI TEXT ==========")
            print(ai_result.get("text"))
            print("=============================")

            parsed = parse_ai_change(ai_result["text"])

            if not any(value.strip() for value in parsed.values()):
                raise ValueError("AI output could not be parsed")

            print("\n========== PARSED ==========")
            print(parsed)
            print("============================")

            defaults = get_change_defaults()

            duration = round(time.time() - start, 2)

            sections = {

                "Change Subject":
                    parsed.get(
                        "Change Subject",
                        prompt_subject or ticket.get("subject", "")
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

                # Editable fields (left empty intentionally — user must
                # fill these in before the Change Request can be created)

                "tested_on_non_prod": "",

                "planned_start_date": "",

                "planned_end_date": "",

                "service": ""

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

            print("\n========== FINAL SECTIONS ==========")
            print(json.dumps(sections, indent=2))
            print("====================================\n")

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
        approver_ids: list[int] | None = None,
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
                        ""
                    ),

                    "cost_impact": "No",

                    "msf_services": [

                        sections.get(
                            "service",
                            ""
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
            # Create Approval Group (Optional)
            # -------------------------------------------------

            if approver_ids:

                self.freshservice.create_approval_group(
                    change_id=change_id,
                    name="CAB Approval",
                    approver_ids=approver_ids,
                )

                print("Approval group created successfully.")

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