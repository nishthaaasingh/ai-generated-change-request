import requests

from app.config import (
    FRESHSERVICE_BASE_URL,
    FRESHSERVICE_API_KEY,
    #FRESHSERVICE_COOKIE,
    #FRESHSERVICE_CSRF_TOKEN
)


class FreshserviceClient:

    def __init__(self):
        self.base_url = FRESHSERVICE_BASE_URL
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