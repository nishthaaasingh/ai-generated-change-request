import requests

from app.config import (
    FRESHSERVICE_BASE_URL,
    FRESHSERVICE_API_KEY,
    FRESHSERVICE_COOKIE,
    FRESHSERVICE_CSRF_TOKEN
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


    def update_validation_field(self, change_id, payload):

        url = (
            f"{self.base_url}"
            f"/api/_/changes/{change_id}/planning-fields"
            f"?id=cfp_validation_and_testing"
        )

        headers = {
            "Content-Type": "application/json",
            "Cookie": FRESHSERVICE_COOKIE,
            "X-CSRF-Token": FRESHSERVICE_CSRF_TOKEN
        }

        response = requests.post(
            url,
            headers=headers,
            json=payload
        )

        print("\n========== UPDATE VALIDATION FIELD ==========")
        print("URL:", url)
        print("Status:", response.status_code)
        print("Response:", response.text)

        response.raise_for_status()

        return response


#       def associate_ticket_with_change(self, change_id, ticket_id):

        url = (
            f"{self.base_url}"
            f"/api/_/changes/{change_id}/tickets/associate"
        )

        headers = {
            "Content-Type": "application/json",
            "Cookie": FRESHSERVICE_COOKIE_2,
            "X-CSRF-Token": FRESHSERVICE_CSRF_TOKEN
        }

        payload = {
            "item_ids": [ticket_id],
            "module_type": "ticket"
        }

        response = requests.put(
            url,
            headers=headers,
            json=payload
        )

        print("\n========== ASSOCIATE TICKET WITH CHANGE ==========")
        print("URL:", url)
        print("Payload:", payload)
        print("Status:", response.status_code)
        print("Response:", response.text)

        response.raise_for_status()

        return response.json()