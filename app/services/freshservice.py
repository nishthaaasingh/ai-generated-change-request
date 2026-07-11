import requests

from app.config import (
    FRESHSERVICE_BASE_URL,
    FRESHSERVICE_API_KEY
)


class FreshserviceClient:

    def __init__(self):
        self.base_url = FRESHSERVICE_BASE_URL
        self.headers = {
            "Content-Type": "application/json"
        }

    def get_ticket(self, ticket_id: int):

        url = f"{self.base_url}/api/v2/tickets/{ticket_id}"

        response = requests.get(
            url,
            auth=(FRESHSERVICE_API_KEY, "X"),
            headers=self.headers
        )

        response.raise_for_status()

        return response.json()

    def create_change(self, payload: dict):

        url = f"{self.base_url}/api/v2/changes"

        response = requests.post(
            url,
            auth=(FRESHSERVICE_API_KEY, "X"),
            headers=self.headers,
            json=payload
        )

        response.raise_for_status()

        return response.json()

    def get_change(self, change_id: int):

        url = f"{self.base_url}/api/v2/changes/{change_id}"

        response = requests.get(
            url,
            auth=(FRESHSERVICE_API_KEY, "X"),
            headers=self.headers
        )

        response.raise_for_status()

        return response.json()

    def update_change(self, change_id: int, payload: dict):

        url = f"{self.base_url}/api/v2/changes/{change_id}"

        response = requests.put(
            url,
            auth=(FRESHSERVICE_API_KEY, "X"),
            headers=self.headers,
            json=payload
        )

        response.raise_for_status()

        return response.json()