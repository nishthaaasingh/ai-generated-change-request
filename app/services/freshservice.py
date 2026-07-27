import requests

from app.config import (
    FRESHSERVICE_BASE_URL,
    FRESHSERVICE_API_KEY,
)


class FreshserviceClient:

    def __init__(self):
        self.base_url = FRESHSERVICE_BASE_URL
        self.api_key = FRESHSERVICE_API_KEY
        self.headers = {
            "Content-Type": "application/json"
        }

    def get_ticket(self, ticket_id: int):

        url = f"{self.base_url}/api/v2/tickets/{ticket_id}?include=requester"

        response = requests.get(
            url,
            auth=(FRESHSERVICE_API_KEY, "X"),
            headers=self.headers
        )

        response.raise_for_status()

        return response.json()

    def get_ticket_conversations(self, ticket_id: int):

        all_conversations = []
        page = 1
        per_page = 100

        while True:

            url = (
                f"{self.base_url}/api/v2/tickets/{ticket_id}/conversations"
                f"?page={page}&per_page={per_page}"
            )

            response = requests.get(
                url,
                auth=(FRESHSERVICE_API_KEY, "X"),
                headers=self.headers
            )

            response.raise_for_status()

            data = response.json()

            conversations = (
                data.get("conversations", [])
                if isinstance(data, dict)
                else data
            )

            if not conversations:
                break

            all_conversations.extend(conversations)

            # Last page reached
            if len(conversations) < per_page:
                break

            page += 1

            # Safety check
            if page > 100:
                break

        return all_conversations

    def get_cabs(self):
        response = requests.get(
            f"{self.base_url}/api/v2/cabs",
            auth=(self.api_key, "X"),
        )
        response.raise_for_status()
        return response.json()["cabs"]

    def get_cab_members(self, cab_id: int):
        response = requests.get(
            f"{self.base_url}/api/v2/cabs/{cab_id}",
            params={"include": "member_details"},
            auth=(self.api_key, "X"),
        )

        print(response.status_code)
        print(response.text)

        response.raise_for_status()

        return response.json()["cab"]["member_details"]

    def create_approval_group(
        self,
        change_id: int,
        name: str,
        approver_ids: list[int],
    ):
        payload = {
            "name": name,
            "approval_type": 1,
            "email_content": "<p>Approval requested via AI Change Request</p>",
            "approver_ids": approver_ids,
        }

        response = requests.post(
            f"{self.base_url}/api/v2/changes/{change_id}/approval-groups",
            auth=(self.api_key, "X"),
            json=payload,
        )

        response.raise_for_status()

        return response.json()

    def create_change(self, payload):

        url = f"{self.base_url}/api/v2/changes"

        response = requests.post(
            url,
            auth=(FRESHSERVICE_API_KEY, "X"),
            headers=self.headers,
            json={"change": payload}
        )

        print("\n========== CREATE CHANGE ==========")
        print(response.status_code)
        print(response.text)

        response.raise_for_status()

        return response.json()

    def update_change(self, change_id, payload):

        url = f"{self.base_url}/api/v2/changes/{change_id}"

        response = requests.put(
            url,
            auth=(FRESHSERVICE_API_KEY, "X"),
            headers=self.headers,
            json={"change": payload}
        )

        print("\n========== UPDATE CHANGE ==========")
        print("URL:", url)
        print("Payload:", payload)
        print("Status:", response.status_code)
        print("Response:", response.text)

        response.raise_for_status()

        return response