from pydantic import BaseModel


class ServiceRequest(BaseModel):
    ticket_id: str
    type: str
    subject: str
    description: str
    priority: str
    company: str
    service: str
