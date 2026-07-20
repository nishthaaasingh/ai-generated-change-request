from datetime import datetime, timedelta, timezone


def get_change_defaults():

    start = datetime.now(timezone.utc) + timedelta(hours=1)
    end = start + timedelta(hours=2)

    return {

        # Freshservice Defaults
        "status": 1,
        "impact": 1,
        "risk": 1,
        "change_type": 1,

        # Agent
        "agent_id": 27006263188,

        # Planning Window
        "planned_start_date": start.isoformat().replace("+00:00", "Z"),
        "planned_end_date": end.isoformat().replace("+00:00", "Z"),

        # Custom Fields
        "custom_fields": {

            "environment": "PROD",

            "tested_on_non_prod": "Yes",

            "cost_impact": "No",

            "msf_services": [
                "Security Group"
            ]
        }
    }